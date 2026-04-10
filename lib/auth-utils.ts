import { Role } from "@/app/generated/prisma/client";
import { createAdminClient } from "@/lib/supabase-server";
import { verify } from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";

const JWT_SECRET = process.env.NEXTAUTH_SECRET!;

export function extractToken(req: NextRequest): string | null {
  const auth = req.headers.get("Authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice(7);
  return null;
}

export function verifyToken(token: string): { id: number; role: Role } | null {
  try {
    const payload = verify(token, JWT_SECRET) as any;
    return { id: Number(payload.id ?? payload.sub), role: payload.role };
  } catch {
    return null;
  }
}

/** Returns the decoded user or a 401 response */
export async function requireAuth(req: NextRequest) {
  const token = extractToken(req);
  if (!token) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  const decoded = verifyToken(token);
  if (!decoded) {
    return { error: NextResponse.json({ error: "Invalid token" }, { status: 401 }) };
  }
  const sb = createAdminClient();
  const { data: user } = await sb
    .from("User")
    .select("id, email, role, isBanned, passwordHash, name")
    .eq("id", decoded.id)
    .single();
  if (!user || user.isBanned) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { user };
}

/** Admin-only guard — accepts Bearer token (mobile) OR NextAuth session cookie (admin dashboard) */
export async function requireAdmin(req: NextRequest) {
  // If a Bearer token is present, use the standard JWT flow
  if (extractToken(req)) {
    const result = await requireAuth(req);
    if ("error" in result) return result;
    if (result.user.role !== "ADMIN") {
      return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
    }
    return result;
  }

  // Fallback: check NextAuth session cookie (admin dashboard browser requests)
  const { auth } = await import("@/lib/auth");
  const session = await auth();
  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if ((session.user as any).role !== "ADMIN") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  const userId = Number((session.user as any).id);
  const sb = createAdminClient();
  const { data: user } = await sb
    .from("User")
    .select("id, email, role, isBanned, passwordHash, name")
    .eq("id", userId)
    .single();
  if (!user || user.isBanned) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { user };
}
