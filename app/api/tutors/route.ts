import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/tutors?subcategoryId=1&search=ali&page=1&type=featured|new
//   &sort=rating|price_asc|price_desc|reviews|online
//   &minPrice=5&maxPrice=50&language=Arabic&minRating=4&onlineOnly=true
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const subcategoryId = searchParams.get("subcategoryId");
  const search = searchParams.get("search") ?? "";
  const type = searchParams.get("type"); // featured | new
  const sort = searchParams.get("sort"); // rating | price_asc | price_desc | reviews | online
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));

  // Filter params
  const minPrice  = searchParams.get("minPrice")  ? Number(searchParams.get("minPrice"))  : null;
  const maxPrice  = searchParams.get("maxPrice")  ? Number(searchParams.get("maxPrice"))  : null;
  const language  = searchParams.get("language")  ?? null;
  const minRating = searchParams.get("minRating") ? Number(searchParams.get("minRating")) : null;
  const onlineOnly = searchParams.get("onlineOnly") === "true";

  const limit = type ? 8 : 20;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const sb = createAdminClient();

  // If filtering by subcategory, resolve eligible tutorIds first
  let tutorIdFilter: number[] | null = null;
  if (subcategoryId) {
    const { data: subjects } = await sb
      .from("TutorSubject")
      .select("tutorId")
      .eq("subcategoryId", Number(subcategoryId));
    tutorIdFilter = (subjects ?? []).map((s: any) => s.tutorId);
    if (tutorIdFilter.length === 0) {
      return NextResponse.json({ tutors: [], page });
    }
  }

  // If filtering by language, resolve tutorIds that teach in that language
  if (language) {
    const { data: langRows } = await sb
      .from("TutorLanguage")
      .select("tutorId")
      .ilike("language", language);
    const langIds = (langRows ?? []).map((r: any) => r.tutorId);
    if (langIds.length === 0) return NextResponse.json({ tutors: [], page });
    tutorIdFilter = tutorIdFilter
      ? tutorIdFilter.filter((id) => langIds.includes(id))
      : langIds;
    if (tutorIdFilter.length === 0) return NextResponse.json({ tutors: [], page });
  }

  let query = sb
    .from("Tutor")
    .select(
      `id, photoUrl, bio, bioAr, hourlyRate, rating, reviewCount, isOnline,
       user:User!inner(id, name, nameAr, isBanned),
       subjects:TutorSubject(subcategory:Subcategory(id, nameEn, nameAr)),
       languages:TutorLanguage(language)`
    )
    .eq("isApproved", true)
    .range(from, to);

  if (tutorIdFilter) query = query.in("id", tutorIdFilter);
  if (minPrice !== null) query = query.gte("hourlyRate", minPrice);
  if (maxPrice !== null) query = query.lte("hourlyRate", maxPrice);
  if (minRating !== null) query = query.gte("rating", minRating);
  if (onlineOnly) query = query.eq("isOnline", true);

  // Apply ordering
  if (type === "new") {
    query = query.order("createdAt", { ascending: false });
  } else if (type === "featured") {
    query = query
      .order("rating", { ascending: false, nullsFirst: false })
      .order("reviewCount", { ascending: false });
  } else if (sort === "price_asc") {
    query = query.order("hourlyRate", { ascending: true, nullsFirst: false });
  } else if (sort === "price_desc") {
    query = query.order("hourlyRate", { ascending: false, nullsFirst: false });
  } else if (sort === "reviews") {
    query = query.order("reviewCount", { ascending: false });
  } else if (sort === "online") {
    query = query
      .order("isOnline", { ascending: false })
      .order("rating", { ascending: false, nullsFirst: false });
  } else {
    // Default: top rated
    query = query
      .order("rating", { ascending: false, nullsFirst: false })
      .order("reviewCount", { ascending: false });
  }

  if (search) {
    query = query.ilike("user.name", `%${search}%`);
  }

  const { data: tutors } = await query;

  const tutorsClean = (tutors ?? [])
    .filter((t: any) => !t.user?.isBanned)
    .map(({ ...t }: any) => ({
      ...t,
      user: t.user ? { id: t.user.id, name: t.user.name, nameAr: t.user.nameAr } : t.user,
    }));

  return NextResponse.json({ tutors: tutorsClean, page });
}
