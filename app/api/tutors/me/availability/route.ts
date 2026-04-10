import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const slotSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Must be HH:MM"),
  endTime:   z.string().regex(/^\d{2}:\d{2}$/, "Must be HH:MM"),
});

const putSchema = z.object({
  slots: z.array(slotSchema),
});

// GET /api/tutors/me/availability — returns authenticated tutor's slots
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
    return NextResponse.json({ error: "Tutor profile not found" }, { status: 404 });
  }

  const { data: slots } = await sb
    .from("TutorAvailability")
    .select("id, dayOfWeek, startTime, endTime")
    .eq("tutorId", tutor.id)
    .order("dayOfWeek", { ascending: true })
    .order("startTime", { ascending: true });

  return NextResponse.json({ slots: slots ?? [] });
}

// PUT /api/tutors/me/availability — replace all slots with the submitted set
export async function PUT(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = putSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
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

  // Delete all existing slots, then insert the new set atomically
  const { error: delError } = await sb
    .from("TutorAvailability")
    .delete()
    .eq("tutorId", tutor.id);

  if (delError) {
    return NextResponse.json({ error: delError.message }, { status: 500 });
  }

  if (parsed.data.slots.length > 0) {
    const rows = parsed.data.slots.map((s) => ({
      tutorId:   tutor.id,
      dayOfWeek: s.dayOfWeek,
      startTime: s.startTime,
      endTime:   s.endTime,
    }));

    const { error: insError } = await sb.from("TutorAvailability").insert(rows);
    if (insError) {
      return NextResponse.json({ error: insError.message }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}
