import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const createSchema = z.object({
  subcategoryId: z.number().int().positive(),
  title: z.string().min(3).max(120),
  titleAr: z.string().max(120).optional(),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().min(30).max(480).default(60),
  maxStudents: z.number().int().min(2).max(100).default(10),
  pricePerStudent: z.number().min(0),
  notes: z.string().max(500).optional(),
});

const SESSION_SELECT = `
  id, title, titleAr, scheduledAt, durationMinutes, maxStudents, pricePerStudent, notes, status, createdAt,
  tutor:Tutor(id, photoUrl, rating, user:User(id, name)),
  subcategory:Subcategory(id, nameEn, nameAr),
  enrollments:GroupEnrollment(id)
`;

// GET /api/group-sessions?subcategoryId=&tutorId=&from=&status=upcoming
export async function GET(req: NextRequest) {
  const sb = createAdminClient();
  const { searchParams } = req.nextUrl;

  let query = sb
    .from("GroupSession")
    .select(SESSION_SELECT)
    .order("scheduledAt", { ascending: true });

  // Default to upcoming sessions only
  const status = searchParams.get("status") ?? "upcoming";
  query = query.eq("status", status);

  const subcategoryId = searchParams.get("subcategoryId");
  if (subcategoryId) query = query.eq("subcategoryId", Number(subcategoryId));

  const tutorId = searchParams.get("tutorId");
  if (tutorId) query = query.eq("tutorId", Number(tutorId));

  // Only sessions in the future
  if (status === "upcoming") {
    query = query.gte("scheduledAt", new Date().toISOString());
  }

  const { data: sessions, error } = await query;
  if (error) {
    console.error("[group-sessions GET]", error);
    return NextResponse.json({ error: "Failed to fetch sessions" }, { status: 500 });
  }

  return NextResponse.json({ sessions });
}

// POST /api/group-sessions — tutor creates a group session
export async function POST(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const sb = createAdminClient();

  // Confirm the caller is a tutor
  const { data: tutor } = await sb
    .from("Tutor")
    .select("id, isApproved")
    .eq("userId", result.user.id)
    .maybeSingle();

  if (!tutor || !tutor.isApproved) {
    return NextResponse.json({ error: "Tutor profile not found or not approved" }, { status: 403 });
  }

  const { subcategoryId, title, titleAr, scheduledAt, durationMinutes, maxStudents, pricePerStudent, notes } = parsed.data;

  const { data: session, error } = await sb
    .from("GroupSession")
    .insert({
      tutorId: tutor.id,
      subcategoryId,
      title,
      titleAr: titleAr ?? null,
      scheduledAt: new Date(scheduledAt).toISOString(),
      durationMinutes,
      maxStudents,
      pricePerStudent,
      notes: notes ?? null,
    })
    .select(SESSION_SELECT)
    .single();

  if (error || !session) {
    console.error("[group-sessions POST]", error);
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
  }

  return NextResponse.json({ session }, { status: 201 });
}
