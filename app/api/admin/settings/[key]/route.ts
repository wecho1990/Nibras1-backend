import { requireAdmin } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const updateSchema = z.object({ value: z.string() });

// PATCH /api/admin/settings/[key]
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const result = await requireAdmin(req);
  if ("error" in result) return result.error;

  const { key } = await params;

  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const sb = createAdminClient();
  const { data: setting } = await sb
    .from("AppSetting")
    .upsert({ key, value: parsed.data.value }, { onConflict: "key" })
    .select()
    .single();

  await sb.from("AuditLog").insert({
    adminId: result.user.id,
    action: "EDIT_APP_SETTING",
    targetType: "AppSetting",
    targetId: 0,
    note: `${key} = ${parsed.data.value}`,
  });

  return NextResponse.json({ setting });
}
