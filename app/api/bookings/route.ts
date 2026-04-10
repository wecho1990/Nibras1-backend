import { requireAuth } from "@/lib/auth-utils";
import { sendPush } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const createSchema = z.object({
  tutorId: z.number().int().positive(),
  subcategoryId: z.number().int().positive(),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().min(30).max(480),
  notes: z.string().max(500).optional(),
});

// GET /api/bookings — my bookings (student or tutor)
export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const { searchParams } = req.nextUrl;
  const role = searchParams.get("role") ?? "student";

  const sb = createAdminClient();
  let query = sb
    .from("Booking")
    .select(
      `id, status, totalPrice, scheduledAt, durationMinutes, notes, createdAt,
       student:User(id, name),
       tutor:Tutor(id, user:User(id, name)),
       subcategory:Subcategory(id, nameEn, nameAr)`
    )
    .order("scheduledAt", { ascending: false });

  if (role === "tutor") {
    // Resolve tutor profile for this user first
    const { data: tutorProfile } = await sb
      .from("Tutor")
      .select("id")
      .eq("userId", result.user.id)
      .maybeSingle();
    if (!tutorProfile) return NextResponse.json({ bookings: [] });
    query = query.eq("tutorId", tutorProfile.id);
  } else {
    query = query.eq("studentId", result.user.id);
  }

  const { data: bookings } = await query;
  return NextResponse.json({ bookings });
}

// POST /api/bookings — create booking
export async function POST(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const { tutorId, subcategoryId, scheduledAt, durationMinutes, notes } = parsed.data;

  const sb = createAdminClient();

  // Verify tutor exists and is approved
  const { data: tutor } = await sb
    .from("Tutor")
    .select("id, userId, isApproved, hourlyRate")
    .eq("id", tutorId)
    .maybeSingle();

  if (!tutor || !tutor.isApproved) {
    return NextResponse.json({ error: "Tutor not available" }, { status: 400 });
  }

  // Prevent booking your own profile
  if (tutor.userId === result.user.id) {
    return NextResponse.json({ error: "Cannot book yourself" }, { status: 400 });
  }

  const totalPrice = tutor.hourlyRate
    ? (durationMinutes / 60) * Number(tutor.hourlyRate)
    : 0;

  const { data: booking } = await sb
    .from("Booking")
    .insert({
      studentId: result.user.id,
      tutorId,
      subcategoryId,
      scheduledAt: new Date(scheduledAt).toISOString(),
      durationMinutes,
      notes,
      totalPrice,
    })
    .select(
      `id, status, totalPrice, scheduledAt, durationMinutes, notes,
       tutor:Tutor(id, user:User(name)),
       subcategory:Subcategory(nameEn, nameAr)`
    )
    .single();

  // Notify tutor about the new booking request (fire-and-forget)
  if (booking && tutor?.userId) {
    void sendPush(
      sb,
      tutor.userId,
      "New booking request",
      `${result.user.name} has requested a session with you.`,
      "booking_new",
      { bookingId: booking.id },
    );
  }

  return NextResponse.json({ booking }, { status: 201 });
}
