import { Text } from "@react-email/components";
import {
  CONTACT,
  EMAIL_BRAND,
  FONTS,
  adminShipmentUrl,
  copyForStatus,
  formatStatusLabel,
  toneForStatus,
  trackUrl,
  type EmailTone
} from "../constants";
import { NecoEmailLayout } from "../layout/neco-layout";
import { CtaButton, CtaRow } from "../components/cta-button";
import { Callout, MetricGrid } from "../components/shipment-facts";
import { ProgressBar } from "../components/progress-bar";
import { RouteCard } from "../components/route-card";
import { StatusBadge } from "../components/status-badge";
import type { ShipmentEmailContext } from "../types";

function customerEyebrow(ctx: ShipmentEmailContext): string {
  switch (ctx.kind) {
    case "created":
      return "Booking confirmed";
    case "location":
      return "Live position";
    case "eta":
      return "Schedule change";
    case "timeline":
      return "Milestone";
    case "updated":
      return "Shipment updated";
    case "status":
      return formatStatusLabel(ctx.shipment.status);
    default:
      return "Shipment update";
  }
}

function headlineForCustomer(ctx: ShipmentEmailContext): string {
  switch (ctx.kind) {
    case "created":
      return "Your shipment is ready to track";
    case "location":
      return "A new location has been logged";
    case "eta":
      return "Estimated delivery date updated";
    case "timeline":
      return "A new milestone was recorded";
    case "updated":
      return "Shipment details were updated";
    case "status":
      return copyForStatus("customer", ctx.shipment.status).headline;
    default:
      return "Your shipment was updated";
  }
}

function bodyForCustomer(ctx: ShipmentEmailContext): string {
  switch (ctx.kind) {
    case "created":
      return "Live tracking is now active for both sender and receiver. Open the link below for route checkpoints.";
    case "location": {
      const label = ctx.shipment.currentLocation || ctx.eventLocation;
      return label
        ? `Latest reported position: ${label}. Open the live map for the full route.`
        : "The shipment position was updated.";
    }
    case "eta":
      return `Estimated delivery moved from ${ctx.previousEta ?? "TBC"} to ${ctx.shipment.eta ?? "TBC"}.`;
    case "timeline":
      return ctx.eventMessage || "A new milestone was added to your shipment timeline.";
    case "updated":
      return "Route, cargo, or delivery instructions for this shipment have been updated.";
    case "status":
      return copyForStatus("customer", ctx.shipment.status).body;
    default:
      return "View the latest details on your tracking page.";
  }
}

function headlineForAdmin(ctx: ShipmentEmailContext): string {
  switch (ctx.kind) {
    case "created":
      return "New shipment created";
    case "location":
      return "Shipment location updated";
    case "eta":
      return "Shipment ETA revised";
    case "timeline":
      return "Timeline milestone logged";
    case "updated":
      return "Shipment details updated";
    case "status":
      return copyForStatus("admin", ctx.shipment.status).headline;
    default:
      return "Shipment updated";
  }
}

function bodyForAdmin(ctx: ShipmentEmailContext): string {
  switch (ctx.kind) {
    case "created":
      return "Review sender, recipient, lane, and opening status in admin.";
    case "location":
      return ctx.shipment.currentLocation || ctx.eventLocation || "Location updated in operations.";
    case "eta":
      return `ETA changed from ${ctx.previousEta ?? "TBC"} to ${ctx.shipment.eta ?? "TBC"}.`;
    case "timeline":
      return ctx.eventMessage || "A timeline event was recorded.";
    case "updated":
      return "Shipment record metadata or party details were updated.";
    case "status": {
      const prev = ctx.previousStatus
        ? `Previous status: ${formatStatusLabel(ctx.previousStatus)}. `
        : "";
      return `${prev}${copyForStatus("admin", ctx.shipment.status).body}`;
    }
    default:
      return "Open admin to review this shipment.";
  }
}

function toneForContext(ctx: ShipmentEmailContext): EmailTone {
  if (ctx.kind === "status" || ctx.shipment.status.toUpperCase() === "EXCEPTION" || ctx.shipment.status.toUpperCase() === "ON_HOLD") {
    return toneForStatus(ctx.shipment.status);
  }
  if (ctx.kind === "eta") return "warning";
  return "default";
}

function HeaderMeta({ status, trackingNumber }: { status: string; trackingNumber: string }) {
  return (
    <table cellPadding={0} cellSpacing={0} role="presentation">
      <tbody>
        <tr>
          <td valign="middle" style={{ paddingRight: "10px" }}>
            <StatusBadge status={status} onDark />
          </td>
          <td valign="middle">
            <Text
              style={{
                margin: 0,
                fontFamily: FONTS.mono,
                fontSize: "13px",
                letterSpacing: "0.04em",
                color: EMAIL_BRAND.textOnDark
              }}
            >
              {trackingNumber}
            </Text>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

function ShipmentBody({ ctx, isAdmin }: { ctx: ShipmentEmailContext; isAdmin: boolean }) {
  const isException =
    ctx.shipment.status.toUpperCase() === "EXCEPTION" ||
    ctx.shipment.status.toUpperCase() === "ON_HOLD";
  const tone = toneForStatus(ctx.shipment.status);
  const accentColor =
    tone === "success"
      ? EMAIL_BRAND.success
      : tone === "danger"
        ? EMAIL_BRAND.error
        : tone === "warning"
          ? EMAIL_BRAND.warning
          : tone === "customs"
            ? EMAIL_BRAND.purple
            : EMAIL_BRAND.navy;

  const extra: Array<{ label: string; value: string }> = [];
  if (ctx.shipment.currentLocation) {
    extra.push({ label: "Current location", value: ctx.shipment.currentLocation });
  }
  if (ctx.shipment.senderName || ctx.shipment.senderEmail) {
    extra.push({
      label: "Sender",
      value: [ctx.shipment.senderName, ctx.shipment.senderEmail].filter(Boolean).join(" · ")
    });
  }
  if (ctx.shipment.recipientName || ctx.shipment.recipientEmail) {
    extra.push({
      label: "Recipient",
      value: [ctx.shipment.recipientName, ctx.shipment.recipientEmail].filter(Boolean).join(" · ")
    });
  }

  return (
    <>
      <RouteCard origin={ctx.shipment.origin} destination={ctx.shipment.destination} />
      <ProgressBar progress={ctx.shipment.progress} accent={accentColor} />
      {ctx.eventMessage ? <Callout title="Latest event" body={ctx.eventMessage} /> : null}
      {isException ? (
        <Callout
          title={ctx.shipment.status.toUpperCase() === "ON_HOLD" ? "Shipment on hold" : "Exception"}
          body={isAdmin ? bodyForAdmin(ctx) : bodyForCustomer(ctx)}
          tone="danger"
        />
      ) : null}
      <MetricGrid shipment={ctx.shipment} extra={extra} />
      {isAdmin ? (
        <CtaRow>
          <CtaButton
            href={adminShipmentUrl(ctx.shipment.trackingNumber)}
            label="Open in admin"
            variant={isException ? "danger" : "primary"}
          />
        </CtaRow>
      ) : (
        <>
          <CtaRow>
            <CtaButton
              href={trackUrl(ctx.shipment.trackingNumber)}
              label="Track shipment"
              variant={isException ? "danger" : "primary"}
            />
          </CtaRow>
          <Text style={{ margin: "0 0 12px", fontSize: "12px", color: EMAIL_BRAND.textSecondary }}>
            Questions? {CONTACT.email}
          </Text>
        </>
      )}
    </>
  );
}

export function CustomerShipmentEmail({
  ctx,
  roleLabel = "Tracking"
}: {
  ctx: ShipmentEmailContext;
  roleLabel?: "Sender" | "Recipient" | "Tracking";
}) {
  const roleNote =
    roleLabel === "Sender"
      ? "Sent to you as the shipment sender. "
      : roleLabel === "Recipient"
        ? "Sent to you as the shipment recipient. "
        : "";
  return (
    <NecoEmailLayout
      preview={`${ctx.shipment.trackingNumber} — ${headlineForCustomer(ctx)}`}
      audience="customer"
      tone={toneForContext(ctx)}
      eyebrow={customerEyebrow(ctx)}
      headline={headlineForCustomer(ctx)}
      subhead={`${roleNote}${bodyForCustomer(ctx)}`}
      headerMeta={<HeaderMeta status={ctx.shipment.status} trackingNumber={ctx.shipment.trackingNumber} />}
    >
      <ShipmentBody ctx={ctx} isAdmin={false} />
    </NecoEmailLayout>
  );
}

export function AdminShipmentEmail({ ctx }: { ctx: ShipmentEmailContext }) {
  return (
    <NecoEmailLayout
      preview={`[Admin] ${ctx.shipment.trackingNumber} — ${headlineForAdmin(ctx)}`}
      audience="admin"
      tone={toneForContext(ctx)}
      eyebrow={ctx.kind === "created" ? "New booking" : formatStatusLabel(ctx.shipment.status)}
      headline={headlineForAdmin(ctx)}
      subhead={bodyForAdmin(ctx)}
      headerMeta={<HeaderMeta status={ctx.shipment.status} trackingNumber={ctx.shipment.trackingNumber} />}
    >
      <ShipmentBody ctx={ctx} isAdmin />
    </NecoEmailLayout>
  );
}

export function customerShipmentSubject(ctx: ShipmentEmailContext): string {
  const tn = ctx.shipment.trackingNumber;
  switch (ctx.kind) {
    case "created":
      return `Tracking ready — ${tn}`;
    case "location":
      return `Location update — ${tn}`;
    case "eta":
      return `ETA revised — ${tn}`;
    case "timeline":
      return `Shipment milestone — ${tn}`;
    case "updated":
      return `Shipment details updated — ${tn}`;
    case "status":
      return `${tn} is now ${formatStatusLabel(ctx.shipment.status)}`;
    default:
      return `Shipment update — ${tn}`;
  }
}

export function adminShipmentSubject(ctx: ShipmentEmailContext): string {
  const tn = ctx.shipment.trackingNumber;
  const urgent =
    ctx.shipment.status.toUpperCase() === "EXCEPTION" || ctx.shipment.status.toUpperCase() === "ON_HOLD"
      ? "⚠ "
      : "";
  switch (ctx.kind) {
    case "created":
      return `${urgent}[Admin] New shipment ${tn}`;
    case "location":
      return `${urgent}[Admin] Position updated — ${tn}`;
    case "eta":
      return `${urgent}[Admin] ETA changed — ${tn}`;
    case "timeline":
      return `${urgent}[Admin] Timeline event — ${tn}`;
    case "updated":
      return `${urgent}[Admin] Shipment updated — ${tn}`;
    case "status":
      return `${urgent}[Admin] ${tn} → ${formatStatusLabel(ctx.shipment.status)}`;
    default:
      return `${urgent}[Admin] Shipment update — ${tn}`;
  }
}
