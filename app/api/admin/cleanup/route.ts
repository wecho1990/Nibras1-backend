import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// POST /api/admin/cleanup
// Removes duplicate categories (keeps the lowest id for each nameEn)
// and their cascaded subcategories. Protected by SEED_SECRET.
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-seed-secret");
  if (!secret || secret.trim() !== (process.env.SEED_SECRET ?? "").trim()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sb = createAdminClient();

    // Fetch all categories
    const { data: cats, error: fetchErr } = await sb
      .from("Category")
      .select("id, nameEn")
      .order("id", { ascending: true });
    if (fetchErr) throw new Error(fetchErr.message);

    // Find which IDs to keep (lowest id per nameEn) and which to delete
    const keep = new Map<string, number>();
    const deleteIds: number[] = [];
    for (const cat of cats ?? []) {
      if (!keep.has(cat.nameEn)) {
        keep.set(cat.nameEn, cat.id);
      } else {
        deleteIds.push(cat.id);
      }
    }

    if (deleteIds.length === 0) {
      return NextResponse.json({ success: true, message: "No duplicates found" });
    }

    // Delete subcategories linked to duplicate categories first (no cascade in Supabase)
    const { error: subDelErr } = await sb
      .from("Subcategory")
      .delete()
      .in("categoryId", deleteIds);
    if (subDelErr) throw new Error(`Subcategory delete failed: ${subDelErr.message}`);

    // Delete duplicate categories
    const { error: delErr } = await sb
      .from("Category")
      .delete()
      .in("id", deleteIds);
    if (delErr) throw new Error(`Delete failed: ${delErr.message}`);

    return NextResponse.json({
      success: true,
      deleted: deleteIds.length,
      kept: keep.size,
      deletedIds: deleteIds,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
