import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const tutorId = Number(id);
  if (isNaN(tutorId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const sb = createAdminClient();
  const { data: tutor } = await sb
    .from("Tutor")
    .select(
      `id, photoUrl, bio, bioAr, hourlyRate, rating, reviewCount,
       user:User(id, name, nameAr, email),
       subjects:TutorSubject(
         subcategory:Subcategory(id, nameEn, nameAr,
           category:Category(id, nameEn, nameAr)
         )
       ),
       languages:TutorLanguage(language),
       locations:TutorLocation(city, country, timeSlots),
       reviews:Review(
         id, rating, comment, createdAt,
         reviewer:User(name)
       )`
    )
    .eq("id", tutorId)
    .eq("reviews.isHidden", false)
    .maybeSingle();

  if (!tutor) {
    return NextResponse.json({ error: "Tutor not found" }, { status: 404 });
  }

  // Sort reviews newest first and limit to 10
  if (tutor.reviews) {
    (tutor as any).reviews = (tutor.reviews as any[])
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);
  }

  return NextResponse.json({ tutor });
}
