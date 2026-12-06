import { z } from "zod";
import { render } from "@react-email/render";
import { jsonError, jsonOk, requirePermission } from "@/lib/api";
import { sendEmail } from "@/lib/services/email";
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
import { AdminEmailDeliveryFailed } from "@/emails/templates/system-emails";
import type { ShipmentEmailContext } from "@/emails/types";

const SAMPLE_SHIPMENT: ShipmentEmailContext["shipment"] = {
  id: "shp_preview_1",
  trackingNumber: "NS-DEMO-2026-7842",
  status: "IN_TRANSIT",
  origin: "Los Angeles, US",
  destination: "Frankfurt, DE",
  carrier: "NecoShip Air",
  serviceType: "EXPRESS_AIR",
  eta: "2026-12-18",
  progress: 68,
  recipientName: "Elena Vance",
  recipientEmail: "elena@example.com",
  itemName: "Medical Diagnostic Modules",
  currentLocation: "London Heathrow Hub, UK"
};

export type EmailTemplateKey =
  | "customer-created"
  | "customer-hold"
  | "admin-exception"
  | "contact-confirmation"
  | "system-failure";

async function renderTemplateHtml(key: EmailTemplateKey): Promise<{ subject: string; html: string }> {
  switch (key) {
    case "customer-created": {
      const ctx: ShipmentEmailContext = { shipment: { ...SAMPLE_SHIPMENT, status: "BOOKED", progress: 15 }, kind: "created" };
      return { subject: customerShipmentSubject(ctx), html: await render(CustomerShipmentEmail({ ctx })) };
    }
    case "customer-hold": {
      const ctx: ShipmentEmailContext = {
        shipment: { ...SAMPLE_SHIPMENT, status: "ON_HOLD", progress: 54 },
        kind: "status",
        previousStatus: "IN_TRANSIT",
        eventMessage: "Awaiting commercial invoice verification at customs hub."
      };
      return { subject: customerShipmentSubject(ctx), html: await render(CustomerShipmentEmail({ ctx })) };
    }
    case "admin-exception": {
      const ctx: ShipmentEmailContext = {
        shipment: { ...SAMPLE_SHIPMENT, status: "EXCEPTION", progress: 60 },
        kind: "status",
        previousStatus: "IN_TRANSIT",
        eventMessage: "Weather delay reported at regional linehaul hub."
      };
      return { subject: adminShipmentSubject(ctx), html: await render(AdminShipmentEmail({ ctx })) };
    }
    case "contact-confirmation":
      return {
        subject: "We received your inquiry — NecoShip Global",
        html: await render(
          CustomerContactConfirmation({
            data: {
              name: "Jordan Mercer",
              email: "jordan@example.com",
              company: "Meridian MedTech",
              issueType: "Corporate shipping / sales",
              trackingNumber: "NS-DEMO-2026-7842",
              message: "Requesting recurring US–EU temperature-controlled air lane pricing."
            }
          })
        )
      };
    case "system-failure":
      return {
        subject: "[System] Email delivery alert",
        html: await render(
          AdminEmailDeliveryFailed({
            template: "CustomerShipmentEmail",
            recipient: "customer@example.com",
            trackingNumber: "NS-DEMO-2026-7842",
            errorMessage: "Resend domain verification pending"
          })
        )
      };
  }
}

export async function GET(request: Request) {
  const { error } = await requirePermission("admin.access");
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const template = (searchParams.get("template") || "customer-created") as EmailTemplateKey;
  const rendered = await renderTemplateHtml(template);
  return jsonOk(rendered);
}

const sendSchema = z.object({
  template: z.enum([
    "customer-created",
    "customer-hold",
    "admin-exception",
    "contact-confirmation",
    "system-failure"
  ]),
  to: z.string().email()
});

export async function POST(request: Request) {
  const { error } = await requirePermission("admin.access");
  if (error) return error;

  const raw = await request.json().catch(() => null);
  const parsed = sendSchema.safeParse(raw);
  if (!parsed.success) {
    return jsonError("Provide a valid template and recipient email", 400);
  }

  const rendered = await renderTemplateHtml(parsed.data.template);
  const result = await sendEmail({
    to: parsed.data.to,
    subject: rendered.subject,
    html: rendered.html
  });
  return jsonOk({ ok: true, id: result.id, provider: result.provider });
}
