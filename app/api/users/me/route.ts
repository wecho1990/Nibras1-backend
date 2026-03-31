import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// GET /api/users/me — current user profile
export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  return NextResponse.json({
    user: {
      id: result.user.id,
      email: result.user.email,
      name: result.user.name,
      role: result.user.role,
    },
  });
}

const patchSchema = z.object({
  name: z.string().min(2).max(100),
});

// PATCH /api/users/me — update display name
export async function PATCH(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const sb = createAdminClient();
  const { data: user } = await sb
    .from("User")
    .update({ name: parsed.data.name })
    .eq("id", result.user.id)
    .select("id, email, name, role")
    .single();

  return NextResponse.json({ user });
}
