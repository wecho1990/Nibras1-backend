import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const addSchema = z.object({
  subcategoryId: z.number().int().positive(),
});

// GET /api/tutors/me/subjects — list tutor's current subjects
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
    return NextResponse.json({ subjects: [] });
  }

  const { data: subjects, error } = await sb
    .from("TutorSubject")
    .select("subcategoryId, subcategory:Subcategory(id, nameEn, nameAr, groupEn)")
    .eq("tutorId", tutor.id)
    .order("subcategoryId");

  if (error) {
    return NextResponse.json({ error: "Failed to fetch subjects" }, { status: 500 });
  }

  return NextResponse.json({
    subjects: (subjects ?? []).map((s) => ({
      subcategoryId: s.subcategoryId,
      nameEn: (s.subcategory as any)?.nameEn ?? "",
      nameAr: (s.subcategory as any)?.nameAr ?? null,
      groupEn: (s.subcategory as any)?.groupEn ?? null,
    })),
  });
}

// POST /api/tutors/me/subjects — add a subject
export async function POST(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = addSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const sb = createAdminClient();

  const { data: tutor } = await sb
    .from("Tutor")
    .select("id")
    .eq("userId", result.user.id)
    .maybeSingle();

  if (!tutor) {
    return NextResponse.json({ error: "Tutor profile not found" }, { status: 404 });
  }

  // Check for existing
  const { data: existing } = await sb
    .from("TutorSubject")
    .select("id")
    .eq("tutorId", tutor.id)
    .eq("subcategoryId", parsed.data.subcategoryId)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ error: "Subject already added" }, { status: 409 });
  }

  const { error } = await sb
    .from("TutorSubject")
    .insert({ tutorId: tutor.id, subcategoryId: parsed.data.subcategoryId });

  if (error) {
    return NextResponse.json({ error: "Failed to add subject" }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
