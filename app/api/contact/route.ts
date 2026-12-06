import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { allowMemoryStore } from "@/lib/runtime";
import { memoryStore } from "@/lib/repository/memory-store";
import { rateLimit } from "@/lib/rate-limit";
import { sendContactEmails } from "@/lib/services/shipment-notifications";

const bodySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required").max(200),
  company: z.string().trim().max(160).optional().nullable(),
  issueType: z.string().trim().max(120).optional().nullable(),
  trackingNumber: z.string().trim().max(64).optional().nullable(),
  message: z.string().trim().min(5, "Message must be at least 5 characters").max(5000),
  website: z.string().optional().nullable()
});

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  const limitResult = rateLimit({ key: `contact:${ip}`, limit: 8, windowMs: 60_000 });
  if (!limitResult.allowed) {
    return jsonError("Too many requests. Please try again shortly.", 429);
  }

  const raw = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return jsonError("Invalid contact form payload", 400, parsed.error.flatten());
  }

  const { name, email, company, issueType, trackingNumber, message, website } = parsed.data;

  // Honeypot trap for bots.
  if (website && website.trim().length > 0) {
    return jsonOk({ ok: true, id: "accepted" });
  }

  let savedId = `contact_${Date.now()}`;
  let persisted = false;

  if (isDatabaseConfigured()) {
    try {
      const created = await prisma.contactMessage.create({
        data: {
          name,
          email,
          company: company || null,
          issueType: issueType || null,
          trackingNumber: trackingNumber || null,
          message
        }
      });
      savedId = created.id;
      persisted = true;
    } catch {
      if (!allowMemoryStore()) {
        return jsonError("Failed to save contact inquiry", 500);
      }
    }
  }

  if (!persisted && allowMemoryStore()) {
    memoryStore.contactMessages.unshift({
      id: savedId,
      name,
      email,
      company: company || null,
      issueType: issueType || null,
      trackingNumber: trackingNumber || null,
      message,
      createdAt: new Date().toISOString()
    });
    persisted = true;
  }

  if (!persisted) {
    return jsonError("Contact storage is unavailable", 503);
  }

  const { customerSent, adminSent } = await sendContactEmails({
    name,
    email,
    company: company || null,
    issueType: issueType || null,
    trackingNumber: trackingNumber || null,
    message
  });

  return jsonOk({
    ok: true,
    id: savedId,
    customerConfirmationSent: customerSent,
    adminNotified: adminSent
  });
}
