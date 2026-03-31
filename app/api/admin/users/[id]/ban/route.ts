import { requireAdmin } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({ ban: z.boolean() });

// PATCH /api/admin/users/[id]/ban
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const { id } = await params;
  const userId = Number(id);
  if (isNaN(userId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const sb = createAdminClient();
  const { data: user } = await sb
    .from("User")
    .update({ isBanned: parsed.data.ban })
    .eq("id", userId)
    .select("id, email, isBanned")
    .single();

  await sb.from("AuditLog").insert({
    adminId: result.user.id,
    action: parsed.data.ban ? "BAN_USER" : "UNBAN_USER",
    targetType: "User",
    targetId: userId,
  });

  return NextResponse.json({ user });
}
