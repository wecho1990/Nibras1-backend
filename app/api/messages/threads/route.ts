import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/messages/threads — inbox for the current user (student or tutor)
export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const sb = createAdminClient();
  const userId = result.user.id;
  const role = result.user.role;

  let bookings: any[] = [];

  if (role === "TUTOR") {
    const { data: tutorProfile } = await sb
      .from("Tutor")
      .select("id")
      .eq("userId", userId)
      .maybeSingle();

    if (!tutorProfile) return NextResponse.json({ threads: [] });

    const { data } = await sb
      .from("Booking")
      .select(
        `id, scheduledAt, status,
         student:User!Booking_studentId_fkey(id, name),
         subcategory:Subcategory(nameEn, nameAr)`
      )
      .eq("tutorId", tutorProfile.id)
      .eq("status", "CONFIRMED")
      .order("scheduledAt", { ascending: false });

    bookings = data ?? [];
  } else {
    const { data } = await sb
      .from("Booking")
      .select(
        `id, scheduledAt, status,
         tutor:Tutor!Booking_tutorId_fkey(id, user:User!Tutor_userId_fkey(id, name)),
         subcategory:Subcategory(nameEn, nameAr)`
      )
      .eq("studentId", userId)
      .eq("status", "CONFIRMED")
      .order("scheduledAt", { ascending: false });

    bookings = data ?? [];
  }

  // Attach last message to each booking thread
  const bookingThreads = await Promise.all(
    bookings.map(async (b: any) => {
      const { data: lastMsg } = await sb
        .from("Message")
        .select("content, createdAt")
        .eq("bookingId", b.id)
        .order("createdAt", { ascending: false })
        .limit(1)
        .maybeSingle();

      const otherName =
        role === "TUTOR"
          ? (b.student?.name ?? "Student")
          : (b.tutor?.user?.name ?? "Tutor");

      return {
        booking_id: b.id,
        booking_date: b.scheduledAt,
        other_name: otherName,
        subject_name: b.subcategory?.nameEn ?? null,
        last_message: lastMsg?.content ?? null,
        last_sent_at: lastMsg?.createdAt ?? null,
        is_direct: false,
        conversation_id: null as number | null,
      };
    })
  );

  // ── Direct message threads ─────────────────────────────────────────────────
  const { data: directConvs } = await sb
    .from("DirectConversation")
    .select(`
      id, createdAt,
      userA:User!DirectConversation_userAId_fkey(id, name),
      userB:User!DirectConversation_userBId_fkey(id, name)
    `)
    .or(`userAId.eq.${userId},userBId.eq.${userId}`)
    .order("createdAt", { ascending: false });

  const directThreads = await Promise.all(
    (directConvs ?? []).map(async (conv: any) => {
      const otherUser =
        (conv.userA as any)?.id === userId ? conv.userB : conv.userA;

      const { data: lastMsg } = await sb
        .from("DirectMessage")
        .select("content, createdAt")
        .eq("conversationId", conv.id)
        .order("createdAt", { ascending: false })
        .limit(1)
        .maybeSingle();

      return {
        booking_id: conv.id,          // reuse field — frontend uses as key
        booking_date: conv.createdAt,
        other_name: (otherUser as any)?.name ?? "User",
        subject_name: null,
        last_message: lastMsg?.content ?? null,
        last_sent_at: lastMsg?.createdAt ?? null,
        is_direct: true,
        conversation_id: conv.id,
      };
    })
  );

  const threads = [...bookingThreads, ...directThreads];

  return NextResponse.json({ threads });
}
