import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

const BUCKET = "chat-files";
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

// POST /api/upload/chat-file
// Content-Type: multipart/form-data  —  fields: "file", "bookingId"
// Returns: { url: string; fileType: "image" }
export async function POST(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 });
  }

  const file = formData.get("file") as File | null;
  const bookingId = Number(formData.get("bookingId"));

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (!bookingId || isNaN(bookingId)) {
    return NextResponse.json({ error: "bookingId required" }, { status: 400 });
  }

  // Validate type (images only)
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    return NextResponse.json({ error: "Only JPEG, PNG, and WebP images are supported" }, { status: 400 });
  }

  // Validate size
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File must be under 10 MB" }, { status: 400 });
  }

  const sb = createAdminClient();

  // Verify sender is a participant in the booking
  const { data: booking } = await sb
    .from("Booking")
    .select("studentId, tutor:Tutor(userId)")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  const tutorUserId = (booking.tutor as any)?.userId;
  const isParticipant =
    booking.studentId === result.user.id || tutorUserId === result.user.id;
  if (!isParticipant) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  // Unique path per message so old files are preserved
  const path = `${bookingId}/${result.user.id}_${Date.now()}.${ext}`;

  const { error: uploadError } = await sb.storage
    .from(BUCKET)
    .upload(path, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: publicData } = sb.storage.from(BUCKET).getPublicUrl(path);

  return NextResponse.json({ url: publicData.publicUrl, fileType: "image" });
}
