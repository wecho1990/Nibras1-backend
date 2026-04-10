import { requireAuth } from "@/lib/auth-utils";
import { sendPush } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const body$ = z.object({
  scheduledAt: z.string().datetime(),
  rescheduleNote: z.string().max(500).optional(),
});

// PATCH /api/bookings/[id]/reschedule — student requests a new time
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

  const parsed = body$.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }
  const { scheduledAt, rescheduleNote } = parsed.data;

  const sb = createAdminClient();
  const { data: booking } = await sb
    .from("Booking")
    .select("id, studentId, status, tutor:Tutor(userId, user:User(name))")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  if (booking.studentId !== result.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!["PENDING", "CONFIRMED"].includes(booking.status)) {
    return NextResponse.json(
      { error: "Only pending or confirmed bookings can be rescheduled" },
      { status: 400 }
    );
  }

  const newScheduledAt = new Date(scheduledAt);
  if (newScheduledAt <= new Date()) {
    return NextResponse.json(
      { error: "New session time must be in the future" },
      { status: 400 }
    );
  }

  const updatePayload: Record<string, unknown> = {
    scheduledAt: newScheduledAt.toISOString(),
    rescheduledAt: new Date().toISOString(),
    status: "PENDING",
  };
  if (rescheduleNote !== undefined) {
    updatePayload.rescheduleNote = rescheduleNote;
  }

  const { data: updated, error: updateErr } = await sb
    .from("Booking")
    .update(updatePayload)
    .eq("id", bookingId)
    .select()
    .single();

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 500 });
  }

  // Notify tutor
  const tutorUserId = (booking.tutor as any)?.userId as number | undefined;
  if (tutorUserId) {
    void sendPush(
      sb,
      tutorUserId,
      "Reschedule Request",
      `${result.user.name} wants to change the session time.`,
      "booking_new",
      { bookingId }
    );
  }

  return NextResponse.json({ booking: updated });
}
