import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

export async function sendEmail(input: {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}) {
  if (!env.resendApiKey) {
    logger.info("email.dev_mode", { to: input.to, subject: input.subject });
    return { id: `dev_email_${Date.now()}`, provider: "dev" as const };
  }

  const { Resend } = await import("resend");
  const resend = new Resend(env.resendApiKey);
  const result = await resend.emails.send({
    from: env.emailFrom,
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
    ...(input.replyTo ? { replyTo: input.replyTo } : {})
  });

  if (result.error) {
    logger.error("email.resend_error", {
      to: input.to,
      subject: input.subject,
      error: result.error.message
    });
    throw new Error(result.error.message || "Resend email delivery failed");
  }

  logger.info("email.sent", { id: result.data?.id ?? "unknown", to: input.to, subject: input.subject });
  return { id: result.data?.id ?? "unknown", provider: "resend" as const };
}
