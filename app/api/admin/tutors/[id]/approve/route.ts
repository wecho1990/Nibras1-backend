import { requireAdmin } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({ approve: z.boolean() });

// PATCH /api/admin/tutors/[id]/approve
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const { id } = await params;
  const tutorId = Number(id);
  if (isNaN(tutorId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const sb = createAdminClient();
  const { data: tutor } = await sb
    .from("Tutor")
    .update({ isApproved: parsed.data.approve })
    .eq("id", tutorId)
    .select("id, isApproved, user:User(email)")
    .single();

  await sb.from("AuditLog").insert({
    adminId: result.user.id,
    action: parsed.data.approve ? "APPROVE_TUTOR" : "REJECT_TUTOR",
    targetType: "Tutor",
    targetId: tutorId,
  });

  return NextResponse.json({ tutor });
}
