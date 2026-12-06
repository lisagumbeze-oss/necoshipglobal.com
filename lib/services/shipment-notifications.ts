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
import type {
  ContactEmailData,
  ShipmentEmailContext,
  ShipmentEmailData
} from "@/emails/types";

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

  return {
    statusChanged,
    positionChanged,
    etaChanged,
    progressChanged,
    timelineOnly,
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

  return contexts;
}

export async function dispatchShipmentEmailContexts(contexts: ShipmentEmailContext[]) {
  const adminTo = process.env.CONTACT_TO_EMAIL?.trim() || BRAND.supportEmail;

  for (const ctx of contexts) {
    try {
      const customerTo = ctx.shipment.recipientEmail?.trim();
      if (customerTo) {
        const html = await render(CustomerShipmentEmail({ ctx }));
        await sendEmail({
          to: customerTo,
          subject: customerShipmentSubject(ctx),
          html
        });
      }

      if (adminTo) {
        const adminHtml = await render(AdminShipmentEmail({ ctx }));
        await sendEmail({
          to: adminTo,
          subject: adminShipmentSubject(ctx),
          html: adminHtml
        });
      }
    } catch (error) {
      logger.warn("shipment_email.dispatch_failed", {
        trackingNumber: ctx.shipment.trackingNumber,
        kind: ctx.kind,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }
}

export async function sendContactEmails(data: ContactEmailData) {
  const adminTo = process.env.CONTACT_TO_EMAIL?.trim() || BRAND.supportEmail;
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
      html: adminHtml
    });
    adminSent = true;
  } catch (error) {
    logger.warn("contact_email.admin_failed", {
      error: error instanceof Error ? error.message : String(error)
    });
  }

  return { customerSent, adminSent };
}
