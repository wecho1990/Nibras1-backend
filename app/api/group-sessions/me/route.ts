import { requireAuth } from "@/lib/auth-utils";
import { sendPush } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const SESSION_SELECT = `
  id, title, titleAr, scheduledAt, durationMinutes, maxStudents, pricePerStudent, notes, status, createdAt,
  subcategory:Subcategory(id, nameEn, nameAr),
  enrollments:GroupEnrollment(id, student:User(id, name))
`;

const cancelSchema = z.object({ action: z.literal("cancel") });

// GET /api/group-sessions/me — tutor's own sessions
export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const sb = createAdminClient();

  const { data: tutor } = await sb
    .from("Tutor")
    .select("id")
    .eq("userId", result.user.id)
    .maybeSingle();

  if (!tutor) {
    return NextResponse.json({ sessions: [] });
  }

  const { data: sessions, error } = await sb
    .from("GroupSession")
    .select(SESSION_SELECT)
    .eq("tutorId", tutor.id)
    .order("scheduledAt", { ascending: false });

  if (error) {
    console.error("[group-sessions/me GET]", error);
    return NextResponse.json({ error: "Failed to fetch sessions" }, { status: 500 });
  }

  return NextResponse.json({ sessions });
}

// PATCH /api/group-sessions/me — tutor cancels one of their sessions
// body: { id: number, action: "cancel" }
export async function PATCH(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const sessionId = Number(body?.id);
  const parsed = cancelSchema.safeParse(body);

  if (isNaN(sessionId) || !parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const sb = createAdminClient();

  // Verify ownership
  const { data: tutor } = await sb
    .from("Tutor")
    .select("id")
    .eq("userId", result.user.id)
    .maybeSingle();

  if (!tutor) {
    return NextResponse.json({ error: "Tutor profile not found" }, { status: 403 });
  }

  const { data: session } = await sb
    .from("GroupSession")
    .select("id, tutorId, title")
    .eq("id", sessionId)
    .maybeSingle();

  if (!session || session.tutorId !== tutor.id) {
    return NextResponse.json({ error: "Session not found or not yours" }, { status: 404 });
  }

  const { error } = await sb
    .from("GroupSession")
    .update({ status: "cancelled" })
    .eq("id", sessionId);

  if (error) {
    console.error("[group-sessions/me PATCH]", error);
    return NextResponse.json({ error: "Failed to cancel session" }, { status: 500 });
  }

  // Notify all enrolled students (fire-and-forget)
  const { data: enrollments } = await sb
    .from("GroupEnrollment")
    .select("studentId")
    .eq("groupSessionId", sessionId);

  for (const e of enrollments ?? []) {
    void sendPush(
      sb,
      e.studentId,
      "Session Cancelled",
      `The session "${session.title}" has been cancelled by the tutor`,
      "group_session_cancelled",
      { groupSessionId: sessionId }
    );
  }

  return NextResponse.json({ ok: true });
}
