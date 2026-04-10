import { requireAuth } from "@/lib/auth-utils";
import { sendPush } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const sendSchema = z.object({
  bookingId: z.number().int().positive(),
  content: z.string().max(2000).optional().default(''),
  fileUrl: z.string().url().optional(),
  fileType: z.string().max(20).optional(),
}).refine((d) => d.content.trim().length > 0 || !!d.fileUrl, {
  message: 'content or fileUrl required',
});

// GET /api/messages?bookingId=5
export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const bookingId = Number(req.nextUrl.searchParams.get("bookingId"));
  if (isNaN(bookingId)) {
    return NextResponse.json({ error: "bookingId required" }, { status: 400 });
  }

  const sb = createAdminClient();

  // Verify the user is part of this booking
  const { data: booking } = await sb
    .from("Booking")
    .select("studentId, tutor:Tutor(userId)")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  const tutorUserId = (booking.tutor as any)?.userId;
  const isParticipant = Number(booking.studentId) === result.user.id || Number(tutorUserId) === result.user.id;
  if (!isParticipant) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data: messages } = await sb
    .from("Message")
    .select("id, senderId, content, fileUrl, fileType, createdAt, sender:User(id, name)")
    .eq("bookingId", bookingId)
    .order("createdAt", { ascending: true });

  return NextResponse.json({ messages });
}

// POST /api/messages
export async function POST(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = sendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { bookingId, content, fileUrl, fileType } = parsed.data;

  const sb = createAdminClient();

  // Verify the user is part of this booking
  const { data: booking } = await sb
    .from("Booking")
    .select("studentId, tutor:Tutor(userId)")
    .eq("id", bookingId)
    .maybeSingle();

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  const tutorUserId = (booking.tutor as any)?.userId;
  const isParticipant = Number(booking.studentId) === result.user.id || Number(tutorUserId) === result.user.id;
  if (!isParticipant) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data: message } = await sb
    .from("Message")
    .insert({ bookingId, senderId: result.user.id, content, fileUrl, fileType })
    .select("id, content, fileUrl, fileType, createdAt, sender:User(id, name)")
    .single();

  // Notify the other party in the booking chat (fire-and-forget)
  const msgTutorUserId = (booking.tutor as any)?.userId;
  const otherPartyUserId =
    result.user.id === booking.studentId ? msgTutorUserId : booking.studentId;
  if (otherPartyUserId) {
    void sendPush(
      sb,
      otherPartyUserId,
      `New message from ${result.user.name}`,
      fileUrl ? '📎 Sent an image' : content.slice(0, 80),
      "new_message",
      { bookingId },
    );
  }

  return NextResponse.json({ message }, { status: 201 });
}
