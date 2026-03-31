import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const categoryId = Number(id);
  if (isNaN(categoryId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const sb = createAdminClient();
  const { data: subcategories } = await sb
    .from("Subcategory")
    .select("id, nameEn, nameAr, groupEn, groupAr, icon")
    .eq("categoryId", categoryId)
    .order("groupEn", { ascending: true })
    .order("nameEn", { ascending: true });

  // Group by groupEn
  const groups: Record<string, typeof subcategories> = {};
  for (const sub of subcategories ?? []) {
    const key = sub.groupEn ?? "Other";
    if (!groups[key]) groups[key] = [];
    groups[key]!.push(sub);
  }

  return NextResponse.json({ groups });
}
