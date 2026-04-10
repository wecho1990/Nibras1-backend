import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  token: z.string().min(1).max(500),
});

// POST /api/push-tokens — register (upsert) a push token for the authenticated user
export async function POST(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }

  const sb = createAdminClient();

  // Upsert: if token exists for another user, re-assign it; if same user, no-op
  const { error } = await sb
    .from("PushToken")
    .upsert({ userId: result.user.id, token: parsed.data.token }, { onConflict: "token" });

  if (error) {
    return NextResponse.json({ error: "Failed to register token" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

// DELETE /api/push-tokens — remove a push token on logout
export async function DELETE(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }

  const sb = createAdminClient();
  await sb
    .from("PushToken")
    .delete()
    .eq("token", parsed.data.token)
    .eq("userId", result.user.id);

  return NextResponse.json({ ok: true });
}
