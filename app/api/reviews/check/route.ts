import { requireAuth } from "@/lib/auth-utils";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// GET /api/reviews/check?tutorId=5
// Returns { hasReviewed: boolean }
export async function GET(req: NextRequest) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const tutorId = Number(req.nextUrl.searchParams.get("tutorId"));
  if (isNaN(tutorId) || tutorId <= 0) {
    return NextResponse.json({ error: "Valid tutorId is required" }, { status: 400 });
  }

  const sb = createAdminClient();
  const { data: review } = await sb
    .from("Review")
    .select("id")
    .eq("tutorId", tutorId)
    .eq("reviewerId", result.user.id)
    .maybeSingle();

  return NextResponse.json({ hasReviewed: !!review });
}
