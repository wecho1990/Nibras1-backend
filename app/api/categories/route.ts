import { createAdminClient } from "@/lib/supabase-server";
import { NextResponse } from "next/server";

export async function GET() {
  const sb = createAdminClient();
  const { data: categories } = await sb
    .from("Category")
    .select("id, nameEn, nameAr, icon, subcategories:Subcategory(id)")
    .order("nameEn", { ascending: true });

  const categoriesNorm = (categories ?? []).map((c: any) => ({
    id: c.id,
    nameEn: c.nameEn,
    nameAr: c.nameAr,
    icon: c.icon,
    _count: { subcategories: c.subcategories?.length ?? 0 },
  }));

  return NextResponse.json({ categories: categoriesNorm });
}
