import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

// POST /api/group-sessions/[id]/review — student reviews a past group session
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const { id } = await params;
  const sessionId = Number(id);
  if (isNaN(sessionId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const sb = createAdminClient();

  // Load the session
  const { data: session } = await sb
    .from("GroupSession")
    .select("id, tutorId, scheduledAt, tutor:Tutor(userId)")
    .eq("id", sessionId)
    .maybeSingle();

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  // Must be in the past to review
  if (new Date(session.scheduledAt) > new Date()) {
    return NextResponse.json({ error: "Session has not happened yet" }, { status: 400 });
  }

  // Student must be enrolled
  const { data: enrollment } = await sb
    .from("GroupEnrollment")
    .select("id")
    .eq("groupSessionId", sessionId)
    .eq("studentId", result.user.id)
    .maybeSingle();

  if (!enrollment) {
    return NextResponse.json({ error: "You are not enrolled in this session" }, { status: 403 });
  }

  // Prevent duplicate review
  const { data: existing } = await sb
    .from("GroupSessionReview")
    .select("id")
    .eq("groupSessionId", sessionId)
    .eq("reviewerId", result.user.id)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ error: "Already reviewed" }, { status: 409 });
  }

  const { error: insertError } = await sb.from("GroupSessionReview").insert({
    groupSessionId: sessionId,
    reviewerId: result.user.id,
    tutorId: session.tutorId,
    rating: parsed.data.rating,
    comment: parsed.data.comment ?? null,
  });

  if (insertError) {
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }

  // Recalculate tutor's combined average rating
  // (regular reviews + group session reviews, combined)
  const [{ data: regularRatings }, { data: groupRatings }] = await Promise.all([
    sb.from("Review").select("rating").eq("tutorId", session.tutorId).eq("isHidden", false),
    sb.from("GroupSessionReview").select("rating").eq("tutorId", session.tutorId),
  ]);

  const allRatings = [
    ...(regularRatings ?? []).map((r) => r.rating),
    ...(groupRatings ?? []).map((r) => r.rating),
  ];

  if (allRatings.length > 0) {
    const avg = allRatings.reduce((s, r) => s + r, 0) / allRatings.length;
    await sb
      .from("Tutor")
      .update({ rating: +avg.toFixed(2), reviewCount: allRatings.length })
      .eq("id", session.tutorId);
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
