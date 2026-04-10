import { requireAuth } from "@/lib/auth-utils";
import { sendPush } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const sendSchema = z.object({
  content: z.string().min(1).max(2000),
});

// ─── Helper: verify the caller is a participant of the conversation ────────────

async function verifyParticipant(
  sb: ReturnType<typeof createAdminClient>,
  conversationId: number,
  userId: number,
): Promise<boolean> {
  const { data } = await sb
    .from("DirectConversation")
    .select("userAId, userBId")
    .eq("id", conversationId)
    .maybeSingle();

  if (!data) return false;
  return data.userAId === userId || data.userBId === userId;
}

// GET /api/direct-conversations/[id]/messages
// Returns { messages: [...] }
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const { id } = await params;
  const conversationId = Number(id);
  if (isNaN(conversationId)) {
    return NextResponse.json({ error: "Invalid conversation id" }, { status: 400 });
  }

  const sb = createAdminClient();

  const isParticipant = await verifyParticipant(sb, conversationId, result.user.id);
  if (!isParticipant) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data: messages } = await sb
    .from("DirectMessage")
    .select("id, content, createdAt, sender:User(id, name)")
    .eq("conversationId", conversationId)
    .order("createdAt", { ascending: true });

  return NextResponse.json({ messages: messages ?? [] });
}

// POST /api/direct-conversations/[id]/messages
// Body: { content: string }
// Returns { message }
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const result = await requireAuth(req);
  if ("error" in result) return result.error;

  const { id } = await params;
  const conversationId = Number(id);
  if (isNaN(conversationId)) {
    return NextResponse.json({ error: "Invalid conversation id" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = sendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const sb = createAdminClient();

  // Fetch conversation to verify participant and get other user's id
  const { data: conv } = await sb
    .from("DirectConversation")
    .select("userAId, userBId")
    .eq("id", conversationId)
    .maybeSingle();

  if (!conv || (conv.userAId !== result.user.id && conv.userBId !== result.user.id)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data: message } = await sb
    .from("DirectMessage")
    .insert({ conversationId, senderId: result.user.id, content: parsed.data.content })
    .select("id, content, createdAt, sender:User(id, name)")
    .single();

  // Notify the other participant (fire-and-forget)
  const otherUserId = conv.userAId === result.user.id ? conv.userBId : conv.userAId;
  void sendPush(
    sb,
    otherUserId,
    result.user.name,
    parsed.data.content.slice(0, 80),
    "new_dm",
    { conversationId },
  );

  return NextResponse.json({ message }, { status: 201 });
}
