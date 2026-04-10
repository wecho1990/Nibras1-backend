import { hashPassword } from "@/lib/hash";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

// POST /api/admin/setup-admin
// One-time endpoint to create the initial admin user.
// Protected by SEED_SECRET header.
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-seed-secret");
  if (!secret || secret.trim() !== (process.env.SEED_SECRET ?? "").trim()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const email: string = body.email ?? "admin@nibras.com";
  const password: string = body.password ?? "Admin@123456";
  const name: string = body.name ?? "Admin";

  const sb = createAdminClient();

  // Check if admin already exists
  const { data: existing } = await sb
    .from("User")
    .select("id, role")
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    if (existing.role === "ADMIN") {
      return NextResponse.json({ message: "Admin user already exists", id: existing.id });
    }
    // Upgrade existing user to ADMIN
    await sb.from("User").update({ role: "ADMIN" }).eq("id", existing.id);
    return NextResponse.json({ message: "User upgraded to ADMIN", id: existing.id });
  }

  const passwordHash = await hashPassword(password);
  const { data: user, error } = await sb
    .from("User")
    .insert({ email, passwordHash, name, role: "ADMIN" })
    .select("id, email, name, role")
    .single();

  if (error || !user) {
    return NextResponse.json({ error: "Failed to create admin user", details: error?.message }, { status: 500 });
  }

  return NextResponse.json({ message: "Admin user created", id: user.id, email: user.email }, { status: 201 });
}
