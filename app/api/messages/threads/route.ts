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

  // Attach last message to each thread
  const threads = await Promise.all(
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
      };
    })
  );

  return NextResponse.json({ threads });
}
