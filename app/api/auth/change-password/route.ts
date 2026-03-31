import { requireAuth } from "@/lib/auth-utils";
import { hashPassword } from "@/lib/hash";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

export async function PATCH(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { currentPassword, newPassword } = parsed.data;
  const { verifyPassword } = await import("@/lib/hash");
  const valid = await verifyPassword(currentPassword, result.user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "Current password is incorrect" }, { status: 401 });
  }

  const passwordHash = await hashPassword(newPassword);
  const sb = createAdminClient();
  await sb.from("User").update({ passwordHash }).eq("id", result.user.id);

  return NextResponse.json({ success: true });
}
