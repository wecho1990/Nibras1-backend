import { requireAdmin } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/admin/settings
export async function GET(req: NextRequest) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const sb = createAdminClient();
  const { data: settings } = await sb.from("AppSetting").select("*").order("key", { ascending: true });
  return NextResponse.json({ settings });
}
