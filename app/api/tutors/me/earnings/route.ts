import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/tutors/me/earnings
// Returns income summary for the authenticated tutor.
export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const sb = createAdminClient();

  // Resolve tutorId from userId
  const { data: tutor, error: tutorErr } = await sb
    .from("Tutor")
    .select("id")
    .eq("userId", result.user.id)
    .maybeSingle();

  if (tutorErr || !tutor) {
    return NextResponse.json({ error: "Tutor profile not found" }, { status: 404 });
  }

  // Fetch all bookings for this tutor (all statuses for counts)
  const { data: bookings, error: bErr } = await sb
    .from("Booking")
    .select("status, totalPrice, scheduledAt")
    .eq("tutorId", tutor.id);

  if (bErr) {
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }

  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  let totalEarnings = 0;
  let thisMonthEarnings = 0;
  let confirmedCount = 0;
  let pendingCount = 0;
  let cancelledCount = 0;

  for (const b of bookings ?? []) {
    if (b.status === "CONFIRMED") {
      confirmedCount++;
      const price = Number(b.totalPrice ?? 0);
      totalEarnings += price;
      if (b.scheduledAt && b.scheduledAt >= firstOfMonth) {
        thisMonthEarnings += price;
      }
    } else if (b.status === "PENDING") {
      pendingCount++;
    } else if (b.status === "CANCELLED") {
      cancelledCount++;
    }
  }

  // ─── Group Session Revenue ─────────────────────────────────────────────────
  // Count past non-cancelled group sessions and their enrollment counts.
  const nowIso = now.toISOString();
  const { data: groupSessions } = await sb
    .from("GroupSession")
    .select("id, pricePerStudent, enrollments:GroupEnrollment(id)")
    .eq("tutorId", tutor.id)
    .neq("status", "cancelled")
    .lt("scheduledAt", nowIso);

  let groupSessionTotal = 0;
  let groupSessionCount = 0;
  for (const gs of groupSessions ?? []) {
    const enrollmentCount = Array.isArray(gs.enrollments) ? gs.enrollments.length : 0;
    groupSessionTotal += Number(gs.pricePerStudent ?? 0) * enrollmentCount;
    groupSessionCount++;
  }

  return NextResponse.json({
    totalEarnings: +totalEarnings.toFixed(3),
    thisMonthEarnings: +thisMonthEarnings.toFixed(3),
    confirmedCount,
    pendingCount,
    cancelledCount,
    groupSessionTotal: +groupSessionTotal.toFixed(3),
    groupSessionCount,
    totalCombined: +(totalEarnings + groupSessionTotal).toFixed(3),
  });
}
