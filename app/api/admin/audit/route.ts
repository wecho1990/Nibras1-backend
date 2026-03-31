import { requireAdmin } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/admin/audit?page=1
export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const page = Math.max(1, Number(req.nextUrl.searchParams.get("page") ?? "1"));
  const pageSize = 50;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const sb = createAdminClient();
  const { data: logs, count: total } = await sb
    .from("AuditLog")
    .select(
      `id, action, targetType, targetId, note, createdAt,
       admin:User(id, name)`,
      { count: "exact" }
    )
    .order("createdAt", { ascending: false })
    .range(from, to);

  return NextResponse.json({ logs, total, page, pages: Math.ceil((total ?? 0) / pageSize) });
}
