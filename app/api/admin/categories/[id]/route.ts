import { requireAdmin } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const updateSchema = z.object({
  nameEn: z.string().min(1).max(100).optional(),
  nameAr: z.string().min(1).max(100).optional(),
  icon: z.string().max(50).optional(),
});

// PATCH /api/admin/categories/[id]
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const { id } = await params;
  const catId = Number(id);
  if (isNaN(catId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const sb = createAdminClient();
  const { data: category } = await sb
    .from("Category")
    .update(parsed.data)
    .eq("id", catId)
    .select()
    .single();

  await sb.from("AuditLog").insert({
    adminId: result.user.id,
    action: "EDIT_CATEGORY",
    targetType: "Category",
    targetId: catId,
  });

  return NextResponse.json({ category });
}

// DELETE /api/admin/categories/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const { id } = await params;
  const catId = Number(id);
  if (isNaN(catId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const sb = createAdminClient();
  await sb.from("Category").delete().eq("id", catId);

  await sb.from("AuditLog").insert({
    adminId: result.user.id,
    action: "DELETE_CATEGORY",
    targetType: "Category",
    targetId: catId,
  });

  return NextResponse.json({ success: true });
}
