import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/tutors/[id]/availability
// Public — returns the weekly availability slots for a tutor.
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const tutorId = Number(id);
  if (isNaN(tutorId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const sb = createAdminClient();
  const { data: slots, error } = await sb
    .from("TutorAvailability")
    .select("id, dayOfWeek, startTime, endTime")
    .eq("tutorId", tutorId)
    .order("dayOfWeek", { ascending: true })
    .order("startTime", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ slots: slots ?? [] });
}
