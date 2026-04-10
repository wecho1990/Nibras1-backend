import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY?.trim());
const FROM = "Nibras App <onboarding@resend.dev>";

/**
 * Notify admin when a new tutor registers (needs approval).
 * Silently skips if RESEND_API_KEY is not configured.
 */
export async function sendAdminNewTutorAlert(
  tutorName: string,
  tutorEmail: string,
  tutorId: number
): Promise<void> {
  if (!process.env.RESEND_API_KEY) return;
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@nibras.com";
  const reviewUrl = `${process.env.NEXTAUTH_URL ?? "https://nibras.com"}/admin/tutors?approved=false`;
  try {
    await resend.emails.send({
      from: FROM,
      to: adminEmail,
      subject: "New Tutor Registration – Action Required",
      html: `
        <p>A new tutor has registered and is awaiting approval.</p>
        <ul>
          <li><strong>Name:</strong> ${tutorName}</li>
          <li><strong>Email:</strong> ${tutorEmail}</li>
          <li><strong>Tutor ID:</strong> ${tutorId}</li>
        </ul>
        <p><a href="${reviewUrl}">Review pending tutors →</a></p>
      `,
    });
  } catch {
    // Email failure must never block the API response
  }
}

/**
 * Notify a tutor of their approval or rejection decision.
 * Silently skips if RESEND_API_KEY is not configured.
 */
export async function sendTutorApprovalResult(
  tutorEmail: string,
  tutorName: string,
  approved: boolean
): Promise<void> {
  if (!process.env.RESEND_API_KEY) return;
  try {
    await resend.emails.send({
      from: FROM,
      to: tutorEmail,
      subject: approved
        ? "Your Nibras tutor profile has been approved!"
        : "Update on your Nibras tutor application",
      html: approved
        ? `
          <p>Hi ${tutorName},</p>
          <p>Great news! Your tutor profile on Nibras has been <strong>approved</strong>. You are now visible to students and can start receiving bookings.</p>
          <p>Log in to the app to set up your availability.</p>
          <p>Welcome aboard,<br/>The Nibras Team</p>
        `
        : `
          <p>Hi ${tutorName},</p>
          <p>Thank you for registering as a tutor on Nibras. After reviewing your application, we were unable to approve your profile at this time.</p>
          <p>If you believe this is an error or would like more information, please contact our support team.</p>
          <p>Best regards,<br/>The Nibras Team</p>
        `,
    });
  } catch {
    // Email failure must never block the API response
  }
}
