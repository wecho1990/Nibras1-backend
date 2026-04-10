import { sendPush } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/cron/reminders
// Called by Vercel Cron every 30 minutes.
// Finds CONFIRMED bookings scheduled in the next 50–70 minutes that haven't
// had a reminder sent yet, sends push notifications to both parties, and
// marks them as reminded.
export async function GET(req: NextRequest) {
  // Validate cron secret to prevent unauthorized calls
  const authHeader = req.headers.get("authorization");
  const expectedSecret = `Bearer ${process.env.CRON_SECRET}`;
  if (!process.env.CRON_SECRET || authHeader !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sb = createAdminClient();
  const now = new Date();
  const windowStart = new Date(now.getTime() + 50 * 60 * 1000).toISOString();
  const windowEnd   = new Date(now.getTime() + 70 * 60 * 1000).toISOString();

  // Fetch eligible bookings
  const { data: bookings, error } = await sb
    .from("Booking")
    .select(
      `id, scheduledAt, reminderSent,
       student:User!studentId(id, name),
       tutor:Tutor!tutorId(userId, user:User!userId(id, name))`
    )
    .eq("status", "CONFIRMED")
    .eq("reminderSent", false)
    .gte("scheduledAt", windowStart)
    .lte("scheduledAt", windowEnd);

  if (error) {
    console.error("[cron/reminders] fetch error:", error);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }

  let sent = 0;
  const ids: number[] = [];

  for (const booking of bookings ?? []) {
    const scheduled = new Date(booking.scheduledAt);
    const timeStr = scheduled.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    const dateStr = scheduled.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

    const student = (booking.student as unknown) as { id: number; name: string } | null;
    const tutorRel = (booking.tutor as unknown) as { userId: number; user: { id: number; name: string } } | null;
    const studentName = student?.name ?? "Student";
    const tutorName = tutorRel?.user?.name ?? "Tutor";

    // Notify student
    if (student?.id) {
      await sendPush(
        sb,
        student.id,
        "Session Reminder",
        `Your session with ${tutorName} starts at ${timeStr} on ${dateStr}.`,
        "booking_confirmed",
        { bookingId: booking.id }
      );
    }

    // Notify tutor
    if (tutorRel?.userId) {
      await sendPush(
        sb,
        tutorRel.userId,
        "Session Reminder",
        `Your session with ${studentName} starts at ${timeStr} on ${dateStr}.`,
        "booking_confirmed",
        { bookingId: booking.id }
      );
    }

    ids.push(booking.id);
    sent++;
  }

  // Mark all processed bookings as reminded
  if (ids.length > 0) {
    await sb.from("Booking").update({ reminderSent: true }).in("id", ids);
  }

  return NextResponse.json({ sent, bookingIds: ids });
}
