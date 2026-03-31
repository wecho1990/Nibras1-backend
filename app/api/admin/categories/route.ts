import { requireAdmin } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const createSchema = z.object({
  nameEn: z.string().min(1).max(100),
  nameAr: z.string().min(1).max(100),
  icon: z.string().max(50).optional(),
});

// GET /api/admin/categories
export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const sb = createAdminClient();
  const { data: categories } = await sb
    .from("Category")
    .select("id, nameEn, nameAr, icon, subcategories:Subcategory(id)")
    .order("nameEn", { ascending: true });

  const categoriesNorm = (categories ?? []).map((c: any) => ({
    ...c,
    _count: { subcategories: c.subcategories?.length ?? 0 },
  }));

  return NextResponse.json({ categories: categoriesNorm });
}

// POST /api/admin/categories
export async function POST(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const sb = createAdminClient();
  const { data: category } = await sb.from("Category").insert(parsed.data).select().single();

  await sb.from("AuditLog").insert({
    adminId: result.user.id,
    action: "EDIT_CATEGORY",
    targetType: "Category",
    targetId: category.id,
    note: `Created: ${category.nameEn}`,
  });

  return NextResponse.json({ category }, { status: 201 });
}
