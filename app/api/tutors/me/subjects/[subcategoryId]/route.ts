import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// DELETE /api/tutors/me/subjects/[subcategoryId] — remove a subject
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ subcategoryId: string }> }
) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const { subcategoryId: scId } = await params;
  const subcategoryId = Number(scId);
  if (isNaN(subcategoryId)) {
    return NextResponse.json({ error: "Invalid subcategoryId" }, { status: 400 });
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

  const { error } = await sb
    .from("TutorSubject")
    .delete()
    .eq("tutorId", tutor.id)
    .eq("subcategoryId", subcategoryId);

  if (error) {
    return NextResponse.json({ error: "Failed to remove subject" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
