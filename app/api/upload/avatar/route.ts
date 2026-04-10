import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

const BUCKET = "avatars";
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

// POST /api/upload/avatar
// Content-Type: multipart/form-data  —  field name: "file"
// Returns: { url: string }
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
  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  // Validate type
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    return NextResponse.json({ error: "Only JPEG, PNG and WebP images are allowed" }, { status: 400 });
  }

  // Validate size
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Image must be under 5 MB" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  // One file per user — always overwrite
  const path = `${result.user.id}.${ext}`;

  const sb = createAdminClient();

  const { error: uploadError } = await sb.storage
    .from(BUCKET)
    .upload(path, buffer, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: publicData } = sb.storage.from(BUCKET).getPublicUrl(path);
  const url = `${publicData.publicUrl}?t=${Date.now()}`;

  // If the user is a tutor, persist the URL on their Tutor record automatically
  const { data: tutor } = await sb
    .from("Tutor")
    .select("id")
    .eq("userId", result.user.id)
    .maybeSingle();

  if (tutor) {
    await sb.from("Tutor").update({ photoUrl: url }).eq("id", tutor.id);
  }

  return NextResponse.json({ url });
}
