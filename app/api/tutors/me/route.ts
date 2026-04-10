import { requireAuth } from "@/lib/auth-utils";
import { sendAdminNewTutorAlert } from "@/lib/email";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// Schema for full onboarding submission (all fields optional for flexibility)
const onboardSchema = z.object({
  bio: z.string().max(2000).optional(),
  bioAr: z.string().max(2000).optional(),
  hourlyRate: z.number().positive().optional(),
  subcategoryIds: z.array(z.number()).optional(),
  languages: z.array(z.string()).optional(),
  // Location types from mobile: 'online' | 'at_tutor' | 'at_student' | 'public'
  locationTypes: z.array(z.string()).optional(),
});

// Schema for simple profile edit (bio + rate)
const editSchema = z.object({
  bio: z.string().max(2000).optional(),
  bioAr: z.string().max(2000).optional(),
  hourlyRate: z.number().positive().optional(),
  photoUrl: z.string().nullable().optional(),
});

// GET /api/tutors/me — get my tutor profile
export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const sb = createAdminClient();
  const { data: tutor } = await sb
    .from("Tutor")
    .select(
      `id, photoUrl, bio, bioAr, hourlyRate, rating, reviewCount, isApproved,
       subjects:TutorSubject(subcategory:Subcategory(id, nameEn, nameAr, groupEn)),
       languages:TutorLanguage(language),
       locations:TutorLocation(city, country, timeSlots)`
    )
    .eq("userId", result.user.id)
    .maybeSingle();

  if (!tutor) return NextResponse.json({ tutor: null });
  return NextResponse.json({ tutor });
}

// POST /api/tutors/me — full onboarding submission (creates or updates tutor profile)
export async function POST(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = onboardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const { bio, bioAr, hourlyRate, subcategoryIds, languages, locationTypes } = parsed.data;

  const sb = createAdminClient();

  // Find existing tutor record for this user
  const { data: existing } = await sb
    .from("Tutor")
    .select("id")
    .eq("userId", result.user.id)
    .maybeSingle();

  let tutorId: number;

  if (existing) {
    const updates: Record<string, any> = {};
    if (bio !== undefined) updates.bio = bio;
    if (bioAr !== undefined) updates.bioAr = bioAr;
    if (hourlyRate !== undefined) updates.hourlyRate = hourlyRate;
    if (Object.keys(updates).length > 0) {
      await sb.from("Tutor").update(updates).eq("id", existing.id);
    }
    tutorId = existing.id;
  } else {
    // Promote user role to TUTOR and create tutor record
    await sb.from("User").update({ role: "TUTOR" }).eq("id", result.user.id);
    const { data: created, error } = await sb
      .from("Tutor")
      .insert({ userId: result.user.id, bio, bioAr, hourlyRate })
      .select("id")
      .single();
    if (error || !created) {
      return NextResponse.json({ error: "Failed to create tutor profile" }, { status: 500 });
    }
    tutorId = created.id;
    // Notify admin of new tutor registration (fire-and-forget)
    const { data: userForEmail } = await sb.from("User").select("name, email").eq("id", result.user.id).maybeSingle();
    void sendAdminNewTutorAlert(userForEmail?.name ?? "Unknown", userForEmail?.email ?? "", tutorId);
  }

  // Replace related rows
  const ops: Promise<any>[] = [];
  if (subcategoryIds?.length) {
    ops.push(
      Promise.resolve(
        sb.from("TutorSubject").delete().eq("tutorId", tutorId).then(() =>
          sb.from("TutorSubject").insert(subcategoryIds.map((subcategoryId) => ({ tutorId, subcategoryId })))
        )
      )
    );
  }
  if (languages?.length) {
    ops.push(
      Promise.resolve(
        sb.from("TutorLanguage").delete().eq("tutorId", tutorId).then(() =>
          sb.from("TutorLanguage").insert(languages.map((language) => ({ tutorId, language })))
        )
      )
    );
  }
  if (locationTypes?.length) {
    ops.push(
      Promise.resolve(
        sb.from("TutorLocation").delete().eq("tutorId", tutorId).then(() =>
          sb.from("TutorLocation").insert(
            locationTypes.map((lt) => ({ tutorId, city: lt, country: lt, timeSlots: [] }))
          )
        )
      )
    );
  }
  await Promise.all(ops);

  const { data: tutor } = await sb
    .from("Tutor")
    .select(
      `id, photoUrl, bio, bioAr, hourlyRate, rating, reviewCount, isApproved,
       subjects:TutorSubject(subcategory:Subcategory(id, nameEn, nameAr)),
       languages:TutorLanguage(language),
       locations:TutorLocation(city)`
    )
    .eq("id", tutorId)
    .single();

  return NextResponse.json({ tutor }, { status: 201 });
}

// PATCH /api/tutors/me — simple profile edit (bio, rate, photo)
export async function PATCH(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = editSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const sb = createAdminClient();
  const { data: existing } = await sb
    .from("Tutor")
    .select("id")
    .eq("userId", result.user.id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Tutor profile not found" }, { status: 404 });
  }

  const updates: Record<string, any> = {};
  if (parsed.data.bio !== undefined) updates.bio = parsed.data.bio;
  if (parsed.data.bioAr !== undefined) updates.bioAr = parsed.data.bioAr;
  if (parsed.data.hourlyRate !== undefined) updates.hourlyRate = parsed.data.hourlyRate;
  if (parsed.data.photoUrl !== undefined) updates.photoUrl = parsed.data.photoUrl;

  const { data: tutor } = await sb
    .from("Tutor")
    .update(updates)
    .eq("id", existing.id)
    .select("id, photoUrl, bio, bioAr, hourlyRate, rating, reviewCount, isApproved")
    .single();

  return NextResponse.json({ tutor });
}
