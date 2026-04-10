import { requireAuth } from "@/lib/auth-utils";
import { sendPush } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// PATCH /api/bookings/[id]/cancel — student or tutor cancels
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const { id } = await params;
  const bookingId = Number(id);
  if (isNaN(bookingId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const sb = createAdminClient();
  const { data: booking } = await sb
    .from("Booking")
    .select("id, studentId, status, tutor:Tutor(userId)")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const tutorUserId = (booking.tutor as any)?.userId;
  const isStudent = booking.studentId === result.user.id;
  const isTutor = tutorUserId === result.user.id;
  if (!isStudent && !isTutor) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (booking.status === "CANCELLED") {
    return NextResponse.json({ error: "Already cancelled" }, { status: 400 });
  }

  const { data: updated } = await sb
    .from("Booking")
    .update({ status: "CANCELLED" })
    .eq("id", bookingId)
    .select()
    .single();

  // Notify the other party (fire-and-forget)
  if (isStudent && tutorUserId) {
    void sendPush(
      sb,
      tutorUserId,
      "Booking Cancelled",
      `${result.user.name} cancelled a session.`,
      "booking_cancelled",
      { bookingId },
    );
  } else if (isTutor) {
    void sendPush(
      sb,
      booking.studentId,
      "Booking Cancelled",
      "Your tutor cancelled the session.",
      "booking_cancelled",
      { bookingId },
    );
  }

  return NextResponse.json({ booking: updated });
}
