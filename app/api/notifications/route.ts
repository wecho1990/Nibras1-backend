import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const patchSchema = z.object({
  ids: z.array(z.number().int().positive()).optional(),
  markAllRead: z.boolean().optional(),
});

// GET /api/notifications — inbox for the authenticated user
// Returns { notifications: [...], unreadCount: number }
export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const sb = createAdminClient();

  const { data: notifications } = await sb
    .from("Notification")
    .select("id, title, body, type, data, isRead, createdAt")
    .eq("userId", result.user.id)
    .order("createdAt", { ascending: false })
    .limit(100);

  const unreadCount = (notifications ?? []).filter((n: any) => !n.isRead).length;

  return NextResponse.json({ notifications: notifications ?? [], unreadCount });
}

// PATCH /api/notifications — mark notifications as read
// Body: { markAllRead: true } OR { ids: [1, 2, 3] }
export async function PATCH(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const sb = createAdminClient();

  if (parsed.data.markAllRead) {
    await sb
      .from("Notification")
      .update({ isRead: true })
      .eq("userId", result.user.id)
      .eq("isRead", false);
  } else if (parsed.data.ids && parsed.data.ids.length > 0) {
    await sb
      .from("Notification")
      .update({ isRead: true })
      .in("id", parsed.data.ids)
      .eq("userId", result.user.id);
  }

  return NextResponse.json({ ok: true });
}

// DELETE /api/notifications — permanently delete all notifications for the user
export async function DELETE(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const sb = createAdminClient();
  await sb.from("Notification").delete().eq("userId", result.user.id);

  return NextResponse.json({ ok: true });
}
