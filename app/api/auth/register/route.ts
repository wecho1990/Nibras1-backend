import { hashPassword } from "@/lib/hash";
import { createAdminClient } from "@/lib/supabase-server";
import { sign } from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).max(100),
  nameAr: z.string().max(100).optional(),
  role: z.enum(["STUDENT", "TUTOR"]).default("STUDENT"),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { email, password, name, nameAr, role } = parsed.data;

  const sb = createAdminClient();
  const { data: existing } = await sb
    .from("User")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const { data: user, error: userError } = await sb
    .from("User")
    .insert({ email, passwordHash, name, nameAr, role })
    .select("id, email, name, role")
    .single();

  if (userError || !user) {
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
  }

  // Create an empty Tutor record so the dashboard works immediately
  if (role === "TUTOR") {
    await sb.from("Tutor").insert({ userId: user.id });
  }

  // Return JWT so the user is logged in immediately after registration
  const token = sign(
    { sub: String(user.id), id: user.id, role: user.role },
    process.env.NEXTAUTH_SECRET!,
    { expiresIn: "30d" }
  );

  return NextResponse.json(
    { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } },
    { status: 201 }
  );
}
