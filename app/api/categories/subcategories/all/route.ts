import { createAdminClient } from "@/lib/supabase-server";
import { NextResponse } from "next/server";

// GET /api/categories/subcategories/all
// Public endpoint — returns all subcategories with their parent category info.
// Used by the tutor onboarding subject picker.
export async function GET() {
  const sb = createAdminClient();

  const { data, error } = await sb
    .from("Subcategory")
    .select("id, nameEn, nameAr, groupEn, groupAr, category:Category(nameEn, nameAr)")
    .order("nameEn", { ascending: true });

  if (error) {
    return NextResponse.json({ error: "Failed to fetch subcategories" }, { status: 500 });
  }

  const subcategories = (data ?? []).map((s: any) => ({
    id: s.id,
    nameEn: s.nameEn,
    nameAr: s.nameAr,
    groupLabel: s.groupEn,
    groupLabelAr: s.groupAr,
    category: s.category
      ? { nameEn: s.category.nameEn, nameAr: s.category.nameAr }
      : null,
  }));

  return NextResponse.json({ subcategories });
}
