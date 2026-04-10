import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const createSchema = z.object({
  otherUserId: z.number().int().positive(),
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Always store min as userAId and max as userBId to avoid duplicate pairs. */
function sortedPair(a: number, b: number): { userAId: number; userBId: number } {
  return a < b ? { userAId: a, userBId: b } : { userAId: b, userBId: a };
}

// GET /api/direct-conversations?otherUserId=X
// Returns { conversationId: number | null }
export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const otherUserId = Number(req.nextUrl.searchParams.get("otherUserId"));
  if (!otherUserId || isNaN(otherUserId)) {
    return NextResponse.json({ error: "otherUserId required" }, { status: 400 });
  }

  // Prevent self-conversation
  if (otherUserId === result.user.id) {
    return NextResponse.json({ error: "Cannot create conversation with yourself" }, { status: 400 });
  }

  const sb = createAdminClient();
  const { userAId, userBId } = sortedPair(result.user.id, otherUserId);

  const { data } = await sb
    .from("DirectConversation")
    .select("id")
    .eq("userAId", userAId)
    .eq("userBId", userBId)
    .maybeSingle();

  return NextResponse.json({ conversationId: data?.id ?? null });
}

// POST /api/direct-conversations
// Body: { otherUserId: number }
// Returns { conversationId: number } — idempotent (creates if not exists)
export async function POST(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { otherUserId } = parsed.data;

  if (otherUserId === result.user.id) {
    return NextResponse.json({ error: "Cannot create conversation with yourself" }, { status: 400 });
  }

  const sb = createAdminClient();
  const { userAId, userBId } = sortedPair(result.user.id, otherUserId);

  // Upsert — safe to call repeatedly; @@unique([userAId, userBId]) prevents duplicates
  const { data, error } = await sb
    .from("DirectConversation")
    .upsert({ userAId, userBId }, { onConflict: "userAId,userBId", ignoreDuplicates: false })
    .select("id")
    .single();

  if (error || !data) {
    // Upsert may return empty on conflict (ignoreDuplicates=false but row existed).
    // Fall back to a plain select.
    const { data: existing } = await sb
      .from("DirectConversation")
      .select("id")
      .eq("userAId", userAId)
      .eq("userBId", userBId)
      .single();

    if (!existing) {
      return NextResponse.json({ error: "Failed to create conversation" }, { status: 500 });
    }
    return NextResponse.json({ conversationId: existing.id });
  }

  return NextResponse.json({ conversationId: data.id });
}
