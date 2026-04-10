/**
 * lib/push.ts — Expo Push Notification Utility
 *
 * Sends a push notification to a user AND persists it to the Notification inbox table.
 * All operations are fire-and-forget — errors are logged but never propagate to callers.
 *
 * Usage:
 *   await sendPush(sb, userId, "New booking!", "Student X requested a session.", "booking_new", { bookingId: 5 });
 */

import type { SupabaseClient } from "@supabase/supabase-js";

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

export type NotificationType =
  | "booking_new"
  | "booking_confirmed"
  | "booking_cancelled"
  | "new_message"
  | "new_dm"
  | "tutor_approved"
  | "group_student_joined"
  | "group_session_cancelled";

/**
 * sendPush — fire-and-forget push notification + inbox entry.
 *
 * @param sb         Supabase admin client (already authenticated)
 * @param userId     The recipient's user ID
 * @param title      Notification title (short, displayed in OS tray)
 * @param body       Notification body (1–2 sentences)
 * @param type       Categorizes the notification for routing on tap
 * @param data       Extra metadata forwarded to the app on tap (e.g. { bookingId })
 */
export async function sendPush(
  sb: SupabaseClient,
  userId: number,
  title: string,
  body: string,
  type: NotificationType,
  data: Record<string, unknown> = {},
): Promise<void> {
  try {
    // 1. Persist notification to inbox (always, even if push token missing)
    await sb.from("Notification").insert({ userId, title, body, type, data, isRead: false });

    // 2. Fetch all push tokens for this user
    const { data: tokens } = await sb
      .from("PushToken")
      .select("token")
      .eq("userId", userId);

    if (!tokens || tokens.length === 0) return;

    // 3. Build Expo push messages
    const messages = tokens
      .filter((t: any) => t.token?.startsWith("ExponentPushToken"))
      .map((t: any) => ({
        to: t.token,
        sound: "default",
        title,
        body,
        data: { type, ...data },
        channelId: "default",
      }));

    if (messages.length === 0) return;

    // 4. Send to Expo's push service (chunked at 100 per request)
    const chunkSize = 100;
    for (let i = 0; i < messages.length; i += chunkSize) {
      const chunk = messages.slice(i, i + chunkSize);
      await fetch(EXPO_PUSH_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Accept-Encoding": "gzip, deflate",
        },
        body: JSON.stringify(chunk),
      });
    }
  } catch (err) {
    // Never let push failures break the API response
    console.error("[push] sendPush error:", err);
  }
}
