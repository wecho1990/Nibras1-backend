import { requireAuth } from "@/lib/auth-utils";
import { sendPush } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

const SESSION_SELECT = `
  id, title, titleAr, scheduledAt, durationMinutes, maxStudents, pricePerStudent, notes, status, createdAt,
  tutor:Tutor(id, photoUrl, rating, user:User(id, name)),
  subcategory:Subcategory(id, nameEn, nameAr),
  enrollments:GroupEnrollment(id, studentId, createdAt, student:User(id, name))
`;

// GET /api/group-sessions/[id] — full session detail with enrollments
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const sb = createAdminClient();
  const sessionId = Number(id);
  if (isNaN(sessionId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const { data: session } = await sb
    .from("GroupSession")
    .select(SESSION_SELECT)
    .eq("id", sessionId)
    .maybeSingle();

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  // Check if the caller is enrolled (optional, for UI state)
  let isEnrolled = false;
  const result = await requireAuth(req).catch(() => null);
  if (result && !("error" in result)) {
    const { data: enrollment } = await sb
      .from("GroupEnrollment")
      .select("id")
      .eq("groupSessionId", sessionId)
      .eq("studentId", result.user.id)
      .maybeSingle();
    isEnrolled = !!enrollment;
  }

  return NextResponse.json({ session, isEnrolled });
}

// POST /api/group-sessions/[id] — student joins
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const { id } = await params;
  const sb = createAdminClient();
  const sessionId = Number(id);
  if (isNaN(sessionId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  // Load session
  const { data: session } = await sb
    .from("GroupSession")
    .select("id, tutorId, maxStudents, scheduledAt, status, tutor:Tutor(userId)")
    .eq("id", sessionId)
    .maybeSingle();

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  if (session.status !== "upcoming") {
    return NextResponse.json({ error: "Session is no longer available" }, { status: 400 });
  }
  if (new Date(session.scheduledAt) < new Date()) {
    return NextResponse.json({ error: "Session has already started" }, { status: 400 });
  }
  // Prevent tutor from joining their own session
  if ((session.tutor as any)?.userId === result.user.id) {
    return NextResponse.json({ error: "Cannot join your own session" }, { status: 400 });
  }

  // Check capacity
  const { count: enrolledCount } = await sb
    .from("GroupEnrollment")
    .select("*", { count: "exact", head: true })
    .eq("groupSessionId", sessionId);

  if ((enrolledCount ?? 0) >= session.maxStudents) {
    return NextResponse.json({ error: "Session is full" }, { status: 400 });
  }

  // Insert enrollment (upsert to handle duplicate gracefully)
  const { error } = await sb.from("GroupEnrollment").upsert(
    { groupSessionId: sessionId, studentId: result.user.id },
    { onConflict: "groupSessionId,studentId", ignoreDuplicates: true }
  );

  if (error) {
    console.error("[group-sessions join]", error);
    return NextResponse.json({ error: "Failed to join session" }, { status: 500 });
  }

  // Notify tutor about the new enrollment (fire-and-forget)
  const tutorUserId = (session.tutor as any)?.userId;
  if (tutorUserId) {
    void sendPush(
      sb,
      tutorUserId,
      "New Enrollment",
      `${result.user.name} joined your group session`,
      "group_student_joined",
      { groupSessionId: sessionId }
    );
  }

  return NextResponse.json({ ok: true });
}

// DELETE /api/group-sessions/[id] — student leaves a session
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const { id } = await params;
  const sb = createAdminClient();
  const sessionId = Number(id);
  if (isNaN(sessionId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  // Check session exists and is still upcoming
  const { data: session } = await sb
    .from("GroupSession")
    .select("id, status, scheduledAt")
    .eq("id", sessionId)
    .maybeSingle();

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  if (session.status !== "upcoming") {
    return NextResponse.json({ error: "Cannot leave a session that is not upcoming" }, { status: 400 });
  }
  if (new Date(session.scheduledAt) < new Date()) {
    return NextResponse.json({ error: "Session has already started" }, { status: 400 });
  }

  const { error } = await sb
    .from("GroupEnrollment")
    .delete()
    .eq("groupSessionId", sessionId)
    .eq("studentId", result.user.id);

  if (error) {
    console.error("[group-sessions leave]", error);
    return NextResponse.json({ error: "Failed to leave session" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
