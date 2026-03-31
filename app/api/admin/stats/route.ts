import { requireAdmin } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/admin/stats — overview numbers
export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const sb = createAdminClient();

  const [
    { count: users },
    { count: tutors },
    { count: bookings },
    { count: pendingTutors },
    { data: confirmedBookings },
  ] = await Promise.all([
    sb.from("User").select("*", { count: "exact", head: true }),
    sb.from("Tutor").select("*", { count: "exact", head: true }).eq("isApproved", true),
    sb.from("Booking").select("*", { count: "exact", head: true }),
    sb.from("Tutor").select("*", { count: "exact", head: true }).eq("isApproved", false),
    sb.from("Booking").select("totalPrice").eq("status", "CONFIRMED"),
  ]);

  const revenue =
    confirmedBookings?.reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0) ?? 0;

  return NextResponse.json({ users, tutors, bookings, pendingTutors, revenue });
}
