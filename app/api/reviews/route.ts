import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  bookingId: z.number().int().positive(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
  commentAr: z.string().max(1000).optional(),
});

// POST /api/reviews
export async function POST(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const { bookingId, rating, comment, commentAr } = parsed.data;

  const sb = createAdminClient();

  const { data: booking } = await sb
    .from("Booking")
    .select("id, studentId, status, tutorId")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  if (booking.studentId !== result.user.id) {
    return NextResponse.json({ error: "Only the student can review" }, { status: 403 });
  }
  if (booking.status !== "CONFIRMED") {
    return NextResponse.json({ error: "Booking must be confirmed first" }, { status: 400 });
  }

  // Prevent duplicate review
  const { data: alreadyReviewed } = await sb
    .from("ReviewSubmission")
    .select("id")
    .eq("bookingId", bookingId)
    .maybeSingle();

  if (alreadyReviewed) {
    return NextResponse.json({ error: "Already reviewed" }, { status: 409 });
  }

  // Mark booking as reviewed
  await sb.from("ReviewSubmission").insert({ bookingId });

  // Create the review
  const { data: review, error: reviewError } = await sb
    .from("Review")
    .insert({ tutorId: booking.tutorId, reviewerId: result.user.id, rating, comment, commentAr })
    .select()
    .single();

  if (reviewError || !review) {
    // Rollback: remove the submission marker
    await sb.from("ReviewSubmission").delete().eq("bookingId", bookingId);
    return NextResponse.json({ error: "Failed to create review" }, { status: 500 });
  }

  // Recalculate tutor average rating
  const { data: allRatings } = await sb
    .from("Review")
    .select("rating")
    .eq("tutorId", booking.tutorId)
    .eq("isHidden", false);

  if (allRatings && allRatings.length > 0) {
    const avg = allRatings.reduce((s, r) => s + r.rating, 0) / allRatings.length;
    await sb
      .from("Tutor")
      .update({ rating: avg, reviewCount: allRatings.length })
      .eq("id", booking.tutorId);
  }

  return NextResponse.json({ review }, { status: 201 });
}
