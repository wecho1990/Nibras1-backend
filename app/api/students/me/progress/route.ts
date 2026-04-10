import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/students/me/progress
// Returns aggregated learning stats for the authenticated student.
export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const userId = result.user.id;
  const sb = createAdminClient();

  // Fetch confirmed bookings for this student
  const { data: bookings } = await sb
    .from("Booking")
    .select("id, status, durationMinutes, tutorId, subcategoryId, scheduledAt")
    .eq("studentId", userId);

  const confirmedBookings = (bookings ?? []).filter((b) => b.status === "CONFIRMED");

  const confirmedSessions = confirmedBookings.length;
  const totalHours = +(
    confirmedBookings.reduce((sum, b) => sum + (b.durationMinutes ?? 0), 0) / 60
  ).toFixed(1);

  // Unique tutors from confirmed bookings
  const tutorIds = [...new Set(confirmedBookings.map((b) => b.tutorId).filter(Boolean))];
  const tutorsWorkedWith = tutorIds.length;

  // Unique subcategories from all bookings (confirmed + pending)
  const bookingSubcatIds = [
    ...new Set((bookings ?? []).map((b) => b.subcategoryId).filter(Boolean)),
  ];

  // Fetch group enrollments
  const { data: enrollments } = await sb
    .from("GroupEnrollment")
    .select("id, groupSession:GroupSession(id, subcategoryId)")
    .eq("studentId", userId);

  const groupSessionsJoined = (enrollments ?? []).length;

  // Collect subcategory IDs from group sessions
  const groupSubcatIds = (enrollments ?? [])
    .map((e) => (e.groupSession as any)?.subcategoryId)
    .filter(Boolean);

  // Merge all unique subcategoryIds
  const allSubcatIds = [...new Set([...bookingSubcatIds, ...groupSubcatIds])];
  const subjectsExplored = allSubcatIds.length;

  // Fetch top 3 subject names
  let topSubjects: string[] = [];
  if (allSubcatIds.length > 0) {
    const { data: subcats } = await sb
      .from("Subcategory")
      .select("id, nameEn")
      .in("id", allSubcatIds.slice(0, 3));
    topSubjects = (subcats ?? []).map((s) => s.nameEn);
  }

  // Member since
  const { data: userRecord } = await sb
    .from("User")
    .select("createdAt")
    .eq("id", userId)
    .maybeSingle();

  return NextResponse.json({
    confirmedSessions,
    totalHours,
    groupSessionsJoined,
    subjectsExplored,
    tutorsWorkedWith,
    topSubjects,
    memberSince: userRecord?.createdAt ?? null,
  });
}
