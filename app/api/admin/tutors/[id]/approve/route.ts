import { requireAdmin } from "@/lib/auth-utils";
import { sendTutorApprovalResult } from "@/lib/email";
import { sendPush } from "@/lib/push";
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
    .select("id, userId, isApproved, user:User(email, name)")
    .single();

  await sb.from("AuditLog").insert({
    adminId: result.user.id,
    action: parsed.data.approve ? "APPROVE_TUTOR" : "REJECT_TUTOR",
    targetType: "Tutor",
    targetId: tutorId,
  });

  // Notify tutor of the approval decision (fire-and-forget)
  const userEmail = (tutor?.user as any)?.email ?? "";
  const userName = (tutor?.user as any)?.name ?? "Tutor";
  void sendTutorApprovalResult(userEmail, userName, parsed.data.approve);

  if (parsed.data.approve && tutor?.userId) {
    void sendPush(
      sb,
      tutor.userId,
      "Profile Approved! 🎉",
      "Your tutor profile has been approved. You can now receive bookings.",
      "tutor_approved",
      {},
    );
  }

  return NextResponse.json({ tutor });
}
