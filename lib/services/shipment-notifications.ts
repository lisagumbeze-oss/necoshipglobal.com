import { render } from "@react-email/render";
import { sendEmail } from "@/lib/services/email";
import { logger } from "@/lib/logger";
import { BRAND } from "@/lib/brand";
import {
  AdminShipmentEmail,
  CustomerShipmentEmail,
  adminShipmentSubject,
  customerShipmentSubject
} from "@/emails/templates/shipment-emails";
import {
  AdminContactReceived,
  CustomerContactConfirmation
} from "@/emails/templates/contact-emails";
import {
  AdminPickupReceived,
  AdminQuoteReceived,
  CustomerPickupConfirmation,
  CustomerQuoteConfirmation
} from "@/emails/templates/quote-emails";
import {
  AdminNewUserRegistered,
  PasswordResetCode,
  TrackingAlertSubscribedEmail,
  VerifyEmailCode
} from "@/emails/templates/auth-emails";
import type {
  ContactEmailData,
  PickupEmailData,
  QuoteEmailData,
  ShipmentEmailContext,
  ShipmentEmailData
} from "@/emails/types";

export function adminAlertRecipient(): string {
  return (
    process.env.CONTACT_TO_EMAIL?.trim() ||
    process.env.ADMIN_ALERT_EMAIL?.trim() ||
    BRAND.supportEmail
  );
}

export function formatEmailDate(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString().slice(0, 10);
  }
  const s = String(value).trim();
  return s ? s.slice(0, 10) : null;
}

export function toShipmentEmailData(row: Record<string, unknown>): ShipmentEmailData {
  return {
    id: String(row.id ?? ""),
    trackingNumber: String(row.trackingNumber ?? ""),
    status: String(row.status ?? "BOOKED"),
    origin: String(row.origin ?? "Origin TBC"),
    destination: String(row.destination ?? "Destination TBC"),
    carrier: String(row.carrier ?? BRAND.name),
    serviceType: String(row.serviceType ?? "EXPRESS_AIR"),
    eta: formatEmailDate(row.eta),
    progress: typeof row.progress === "number" ? row.progress : 0,
    senderName: (row.senderName as string | null | undefined) ?? null,
    senderEmail: (row.senderEmail as string | null | undefined) ?? null,
    recipientName: (row.recipientName as string | null | undefined) ?? null,
    recipientEmail:
      (row.recipientEmail as string | null | undefined) ??
      (row.guestEmail as string | null | undefined) ??
      null,
    itemName:
      (row.itemName as string | null | undefined) ??
      (row.commodity as string | null | undefined) ??
      null,
    currentLocation: (row.currentLocation as string | null | undefined) ?? null
  };
}

export interface ShipmentChangeSet {
  statusChanged: boolean;
  positionChanged: boolean;
  etaChanged: boolean;
  progressChanged: boolean;
  timelineOnly: boolean;
  detailsChanged?: boolean;
  previousStatus?: string;
  previousEta?: string | null;
}

export function detectShipmentChanges(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  patch: Record<string, unknown>,
  eventMessage?: string
): ShipmentChangeSet {
  const prevStatus = String(before.status ?? "");
  const nextStatus = String(after.status ?? "");
  const statusChanged =
    Object.prototype.hasOwnProperty.call(patch, "status") && prevStatus !== nextStatus;

  const prevLocation = String(before.currentLocation ?? "").trim();
  const nextLocation = String(after.currentLocation ?? "").trim();
  const positionChanged =
    Object.prototype.hasOwnProperty.call(patch, "currentLocation") &&
    prevLocation !== nextLocation &&
    Boolean(nextLocation);

  const prevEta = formatEmailDate(before.eta);
  const nextEta = formatEmailDate(after.eta);
  const etaChanged =
    Object.prototype.hasOwnProperty.call(patch, "eta") && prevEta !== nextEta;

  const prevProgress = typeof before.progress === "number" ? before.progress : 0;
  const nextProgress = typeof after.progress === "number" ? after.progress : 0;
  const progressChanged =
    Object.prototype.hasOwnProperty.call(patch, "progress") && prevProgress !== nextProgress;

  const timelineOnly =
    Boolean(eventMessage?.trim()) &&
    !statusChanged &&
    !positionChanged &&
    !etaChanged &&
    !progressChanged;

  const detailsChanged =
    !statusChanged &&
    !positionChanged &&
    !etaChanged &&
    !progressChanged &&
    !timelineOnly &&
    Object.keys(patch).length > 0;

  return {
    statusChanged,
    positionChanged,
    etaChanged,
    progressChanged,
    timelineOnly,
    detailsChanged,
    previousStatus: statusChanged ? prevStatus : undefined,
    previousEta: etaChanged ? prevEta : undefined
  };
}

export function buildContexts(
  shipment: ShipmentEmailData,
  changes: ShipmentChangeSet,
  eventMessage?: string,
  eventLocation?: string | null
): ShipmentEmailContext[] {
  const contexts: ShipmentEmailContext[] = [];

  if (changes.statusChanged) {
    contexts.push({
      shipment,
      kind: "status",
      previousStatus: changes.previousStatus,
      eventMessage,
      eventLocation
    });
  }
  if (changes.positionChanged) {
    contexts.push({
      shipment,
      kind: "location",
      eventMessage,
      eventLocation
    });
  }
  if (changes.etaChanged) {
    contexts.push({
      shipment,
      kind: "eta",
      previousEta: changes.previousEta,
      eventMessage,
      eventLocation
    });
  }
  if (changes.timelineOnly || (changes.progressChanged && contexts.length === 0)) {
    contexts.push({
      shipment,
      kind: "timeline",
      eventMessage: eventMessage || `Progress updated to ${shipment.progress}%`,
      eventLocation
    });
  }
  if (changes.detailsChanged && contexts.length === 0) {
    contexts.push({
      shipment,
      kind: "updated",
      eventMessage,
      eventLocation
    });
  }

  return contexts;
}

export async function dispatchShipmentEmailContexts(contexts: ShipmentEmailContext[]) {
  const adminTo = adminAlertRecipient();

  for (const ctx of contexts) {
    const subject = customerShipmentSubject(ctx);
    const recipientTo = ctx.shipment.recipientEmail?.trim() || "";
    const senderTo = ctx.shipment.senderEmail?.trim() || "";

    const customerTargets: Array<{ email: string; roleLabel: "Recipient" | "Sender" }> = [];
    if (recipientTo) {
      customerTargets.push({ email: recipientTo, roleLabel: "Recipient" });
    }
    if (senderTo && senderTo.toLowerCase() !== recipientTo.toLowerCase()) {
      customerTargets.push({ email: senderTo, roleLabel: "Sender" });
    }

    for (const target of customerTargets) {
      try {
        const html = await render(CustomerShipmentEmail({ ctx, roleLabel: target.roleLabel }));
        await sendEmail({
          to: target.email,
          subject,
          html
        });
      } catch (error) {
        logger.warn("shipment_email.customer_failed", {
          trackingNumber: ctx.shipment.trackingNumber,
          kind: ctx.kind,
          roleLabel: target.roleLabel,
          to: target.email,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }

    if (adminTo) {
      try {
        const adminHtml = await render(AdminShipmentEmail({ ctx }));
        await sendEmail({
          to: adminTo,
          subject: adminShipmentSubject(ctx),
          html: adminHtml
        });
      } catch (error) {
        logger.warn("shipment_email.admin_failed", {
          trackingNumber: ctx.shipment.trackingNumber,
          kind: ctx.kind,
          to: adminTo,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }
  }
}

export async function sendContactEmails(data: ContactEmailData) {
  const adminTo = adminAlertRecipient();
  let customerSent = false;
  let adminSent = false;

  try {
    const customerHtml = await render(CustomerContactConfirmation({ data }));
    await sendEmail({
      to: data.email,
      subject: `We received your inquiry — ${BRAND.name}`,
      html: customerHtml
    });
    customerSent = true;
  } catch (error) {
    logger.warn("contact_email.customer_failed", {
      error: error instanceof Error ? error.message : String(error)
    });
  }

  try {
    const adminHtml = await render(AdminContactReceived({ data }));
    await sendEmail({
      to: adminTo,
      subject: `[Contact] ${data.name}${data.company ? ` · ${data.company}` : ""}`,
      html: adminHtml,
      replyTo: data.email
    });
    adminSent = true;
  } catch (error) {
    logger.warn("contact_email.admin_failed", {
      error: error instanceof Error ? error.message : String(error)
    });
  }

  return { customerSent, adminSent };
}

export async function sendQuoteEmails(data: QuoteEmailData) {
  const adminTo = adminAlertRecipient();
  let customerSent = false;
  let adminSent = false;

  try {
    const html = await render(CustomerQuoteConfirmation({ data }));
    await sendEmail({
      to: data.contactEmail,
      subject: `Quotation request ${data.reference} — ${BRAND.name}`,
      html
    });
    customerSent = true;
  } catch (error) {
    logger.warn("quote_email.customer_failed", {
      reference: data.reference,
      error: error instanceof Error ? error.message : String(error)
    });
  }

  try {
    const html = await render(AdminQuoteReceived({ data }));
    await sendEmail({
      to: adminTo,
      subject: `[Quote] ${data.reference} · ${data.originCity} → ${data.destinationCity}`,
      html,
      replyTo: data.contactEmail
    });
    adminSent = true;
  } catch (error) {
    logger.warn("quote_email.admin_failed", {
      reference: data.reference,
      error: error instanceof Error ? error.message : String(error)
    });
  }

  return { customerSent, adminSent };
}

export async function sendPickupEmails(data: PickupEmailData) {
  const adminTo = adminAlertRecipient();
  let customerSent = false;
  let adminSent = false;

  if (data.email) {
    try {
      const html = await render(CustomerPickupConfirmation({ data }));
      await sendEmail({
        to: data.email,
        subject: `Pickup scheduled (${data.reference}) — ${BRAND.name}`,
        html
      });
      customerSent = true;
    } catch (error) {
      logger.warn("pickup_email.customer_failed", {
        reference: data.reference,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }

  try {
    const html = await render(AdminPickupReceived({ data }));
    await sendEmail({
      to: adminTo,
      subject: `[Pickup] ${data.reference} · ${data.contactName}`,
      html,
      replyTo: data.email || undefined
    });
    adminSent = true;
  } catch (error) {
    logger.warn("pickup_email.admin_failed", {
      reference: data.reference,
      error: error instanceof Error ? error.message : String(error)
    });
  }

  return { customerSent, adminSent };
}

export async function sendAuthVerificationEmail(input: {
  email: string;
  name?: string | null;
  code: string;
  accountType?: string;
}) {
  const html = await render(VerifyEmailCode({ name: input.name, code: input.code }));
  await sendEmail({
    to: input.email,
    subject: `Verify your ${BRAND.name} account`,
    html
  });

  const adminTo = adminAlertRecipient();
  try {
    const adminHtml = await render(
      AdminNewUserRegistered({
        name: input.name || input.email,
        email: input.email,
        accountType: input.accountType || "INDIVIDUAL"
      })
    );
    await sendEmail({
      to: adminTo,
      subject: `[Registration] ${input.name || input.email}`,
      html: adminHtml
    });
  } catch (error) {
    logger.warn("register_email.admin_failed", {
      error: error instanceof Error ? error.message : String(error)
    });
  }
}

export async function sendPasswordResetEmail(input: { email: string; code: string }) {
  const html = await render(PasswordResetCode({ code: input.code }));
  await sendEmail({
    to: input.email,
    subject: `Reset your ${BRAND.name} password`,
    html
  });
}

export async function sendTrackingAlertSubscribedEmail(input: {
  email: string;
  trackingNumber: string;
}) {
  const html = await render(TrackingAlertSubscribedEmail({ trackingNumber: input.trackingNumber }));
  await sendEmail({
    to: input.email,
    subject: `Tracking alerts enabled for ${input.trackingNumber} — ${BRAND.name}`,
    html
  });
}
