import { requireAdmin } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/admin/tutors?page=1&approved=false
export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const { searchParams } = req.nextUrl;
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const approvedParam = searchParams.get("approved");
  const pageSize = 25;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const sb = createAdminClient();
  let query = sb
    .from("Tutor")
    .select(
      `id, isApproved, hourlyRate, rating, reviewCount, bio, photoUrl, createdAt,
       user:User!Tutor_userId_fkey(id, name, email, isBanned),
       subjects:TutorSubject(id, subcategory:Subcategory!TutorSubject_subcategoryId_fkey(nameEn)),
       documents:TutorDocument(id)`,
      { count: "exact" }
    )
    .order("id", { ascending: false })
    .range(from, to);

  if (approvedParam !== null) {
    query = query.eq("isApproved", approvedParam === "true");
  }

  const { data: tutors, count: total } = await query;

  // Normalise _count.documents shape to match legacy Prisma format
  const tutorsNorm = (tutors ?? []).map((t: any) => ({
    ...t,
    _count: { documents: t.documents?.length ?? 0 },
  }));

  return NextResponse.json({
    tutors: tutorsNorm,
    total,
    page,
    pages: Math.ceil((total ?? 0) / pageSize),
  });
}
