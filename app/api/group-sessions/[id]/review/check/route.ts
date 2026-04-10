import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/group-sessions/[id]/review/check — has the current user reviewed this session?
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const { id } = await params;
  const sessionId = Number(id);
  if (isNaN(sessionId)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const sb = createAdminClient();

  const { data: existing } = await sb
    .from("GroupSessionReview")
    .select("id")
    .eq("groupSessionId", sessionId)
    .eq("reviewerId", result.user.id)
    .maybeSingle();

  return NextResponse.json({ hasReviewed: !!existing });
}
