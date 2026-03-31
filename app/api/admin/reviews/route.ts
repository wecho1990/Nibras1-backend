import { requireAdmin } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({ id: z.number().int().positive(), hidden: z.boolean() });

// GET /api/admin/reviews?page=1&hidden=false
export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const { searchParams } = req.nextUrl;
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const hiddenParam = searchParams.get("hidden");
  const pageSize = 25;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const sb = createAdminClient();
  let query = sb
    .from("Review")
    .select(
      `id, rating, comment, isHidden, createdAt,
       reviewer:User(id, name),
       tutor:Tutor(id, user:User(name))`,
      { count: "exact" }
    )
    .order("createdAt", { ascending: false })
    .range(from, to);

  if (hiddenParam !== null) {
    query = query.eq("isHidden", hiddenParam === "true");
  }

  const { data: reviews, count: total } = await query;

  return NextResponse.json({ reviews, total, page, pages: Math.ceil((total ?? 0) / pageSize) });
}

// PATCH /api/admin/reviews — toggle review hidden state
export async function PATCH(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { id: reviewId, hidden } = parsed.data;

  const sb = createAdminClient();
  const { data: review } = await sb
    .from("Review")
    .update({ isHidden: hidden })
    .eq("id", reviewId)
    .select()
    .single();

  if (hidden) {
    await sb.from("AuditLog").insert({
      adminId: result.user.id,
      action: "DELETE_REVIEW",
      targetType: "Review",
      targetId: reviewId,
    });
  }

  return NextResponse.json({ review });
}
