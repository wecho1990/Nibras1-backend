import { requireAdmin } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/admin/bookings?page=1&status=PENDING
export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const { searchParams } = req.nextUrl;
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const status = searchParams.get("status");
  const pageSize = 25;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const sb = createAdminClient();
  let query = sb
    .from("Booking")
    .select(
      `id, status, totalPrice, scheduledAt, createdAt,
       student:User(id, name, email),
       tutor:Tutor(id, user:User(id, name)),
       subcategory:Subcategory(nameEn)`,
      { count: "exact" }
    )
    .order("createdAt", { ascending: false })
    .range(from, to);

  if (status) {
    query = query.eq("status", status);
  }

  const { data: bookings, count: total } = await query;

  return NextResponse.json({
    bookings,
    total,
    page,
    pages: Math.ceil((total ?? 0) / pageSize),
  });
}
