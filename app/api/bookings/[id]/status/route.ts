import { requireAuth } from "@/lib/auth-utils";
import { sendPush } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  status: z.enum(["CONFIRMED", "CANCELLED"]),
});

// PATCH /api/bookings/[id]/status — tutor confirms or cancels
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

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const sb = createAdminClient();
  const { data: booking } = await sb
    .from("Booking")
    .select("id, status, studentId, tutor:Tutor(userId, user:User(name))")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  // Only the tutor can update status
  const tutorUserId = (booking.tutor as any)?.userId;
  if (tutorUserId !== result.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (booking.status !== "PENDING") {
    return NextResponse.json({ error: "Booking is not pending" }, { status: 400 });
  }

  const { data: updated } = await sb
    .from("Booking")
    .update({ status: parsed.data.status })
    .eq("id", bookingId)
    .select()
    .single();

  // Notify student of confirmation or cancellation (fire-and-forget)
  const tutorName = (booking.tutor as any)?.user?.name ?? "Your tutor";
  if (parsed.data.status === "CONFIRMED") {
    void sendPush(
      sb,
      (booking as any).studentId,
      "Booking Confirmed ✅",
      `${tutorName} confirmed your session.`,
      "booking_confirmed",
      { bookingId },
    );
  } else {
    void sendPush(
      sb,
      (booking as any).studentId,
      "Booking Cancelled",
      `${tutorName} cancelled your session.`,
      "booking_cancelled",
      { bookingId },
    );
  }

  return NextResponse.json({ booking: updated });
}
