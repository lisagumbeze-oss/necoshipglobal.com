import { Text } from "@react-email/components";
import { CONTACT, EMAIL_BRAND, FONTS, appUrl } from "../constants";
import { NecoEmailLayout } from "../layout/neco-layout";
import { CtaButton, CtaRow } from "../components/cta-button";
import { Callout } from "../components/shipment-facts";
import { RouteCard } from "../components/route-card";
import type { PickupEmailData, QuoteEmailData } from "../types";

function FactRow({ label, value }: { label: string; value: string }) {
  return (
    <tr>
      <td
        style={{
          padding: "7px 0",
          width: "36%",
          fontFamily: FONTS.mono,
          fontSize: "10px",
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: EMAIL_BRAND.textSecondary,
          verticalAlign: "top"
        }}
      >
        {label}
      </td>
      <td
        style={{
          padding: "7px 0",
          fontFamily: FONTS.body,
          fontSize: "14px",
          fontWeight: 500,
          color: EMAIL_BRAND.textPrimary,
          verticalAlign: "top"
        }}
      >
        {value}
      </td>
    </tr>
  );
}

function FactBox({ children }: { children: React.ReactNode }) {
  return (
    <table
      width="100%"
      cellPadding={0}
      cellSpacing={0}
      role="presentation"
      style={{
        margin: "0 0 16px",
        backgroundColor: EMAIL_BRAND.bgLight,
        borderRadius: "12px",
        border: `1px solid ${EMAIL_BRAND.border}`
      }}
    >
      <tbody>
        <tr>
          <td style={{ padding: "8px 18px" }}>
            <table width="100%" cellPadding={0} cellSpacing={0} role="presentation">
              <tbody>{children}</tbody>
            </table>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

export function CustomerQuoteConfirmation({ data }: { data: QuoteEmailData }) {
  const origin = `${data.originCity}, ${data.originCountry}`;
  const destination = `${data.destinationCity}, ${data.destinationCountry}`;
  return (
    <NecoEmailLayout
      preview={`Quotation request ${data.reference} received — NecoShip Global`}
      audience="customer"
      tone="default"
      eyebrow="Quotation request"
      headline={`Thanks, ${data.contactName.split(" ")[0] || data.contactName}.`}
      subhead="Your freight quotation request has been logged. Our commercial desk will reply with confirmed pricing shortly."
    >
      <RouteCard origin={origin} destination={destination} />
      <FactBox>
        <FactRow label="Reference" value={data.reference} />
        <FactRow label="Method" value={data.shippingMethod} />
        <FactRow label="Weight" value={`${data.weightKg} kg (qty ${data.quantity ?? 1})`} />
        {data.commodity ? <FactRow label="Commodity" value={data.commodity} /> : null}
        {data.declaredValueUsd != null ? (
          <FactRow label="Declared value" value={`USD ${data.declaredValueUsd.toFixed(2)}`} />
        ) : null}
      </FactBox>
      {data.notes ? <Callout title="Additional notes" body={data.notes} /> : null}
      <CtaRow>
        <CtaButton href={appUrl("/tracking")} label="Track a shipment" />
      </CtaRow>
      <Text style={{ margin: 0, fontSize: "12px", color: EMAIL_BRAND.textSecondary }}>
        Questions? Email {CONTACT.email}
      </Text>
    </NecoEmailLayout>
  );
}

export function AdminQuoteReceived({ data }: { data: QuoteEmailData }) {
  const origin = `${data.originCity}, ${data.originCountry}`;
  const destination = `${data.destinationCity}, ${data.destinationCountry}`;
  return (
    <NecoEmailLayout
      preview={`[Quote] ${data.reference} from ${data.contactName} (${origin} → ${destination})`}
      audience="admin"
      tone="default"
      eyebrow="New quote request"
      headline={`Quote request ${data.reference}`}
      subhead="A customer submitted a freight quotation request from the public website."
    >
      <RouteCard origin={origin} destination={destination} />
      <FactBox>
        <FactRow label="Customer" value={data.contactName} />
        <FactRow label="Email" value={data.contactEmail} />
        <FactRow label="Method" value={data.shippingMethod} />
        <FactRow label="Weight / Qty" value={`${data.weightKg} kg · qty ${data.quantity ?? 1}`} />
        {data.lengthCm && data.widthCm && data.heightCm ? (
          <FactRow label="Dimensions" value={`${data.lengthCm} × ${data.widthCm} × ${data.heightCm} cm`} />
        ) : null}
        {data.commodity ? <FactRow label="Commodity" value={data.commodity} /> : null}
        {data.declaredValueUsd != null ? (
          <FactRow label="Declared value" value={`USD ${data.declaredValueUsd.toFixed(2)}`} />
        ) : null}
      </FactBox>
      {data.notes ? <Callout title="Customer notes" body={data.notes} /> : null}
      <CtaRow>
        <CtaButton href={`mailto:${data.contactEmail}?subject=${encodeURIComponent(`Re: Quotation Request ${data.reference}`)}`} label="Reply with quote" />
      </CtaRow>
    </NecoEmailLayout>
  );
}

export function CustomerPickupConfirmation({ data }: { data: PickupEmailData }) {
  return (
    <NecoEmailLayout
      preview={`Pickup scheduled (${data.reference}) — NecoShip Global`}
      audience="customer"
      tone="success"
      eyebrow="Pickup scheduled"
      headline="Your courier collection is requested"
      subhead="We have received your collection details and notified our dispatch team."
    >
      <FactBox>
        <FactRow label="Pickup ref" value={data.reference} />
        {data.trackingNumber ? <FactRow label="Tracking" value={data.trackingNumber} /> : null}
        <FactRow label="Contact" value={data.contactName} />
        <FactRow label="Address" value={data.address} />
        <FactRow label="Window start" value={data.windowStart} />
        <FactRow label="Window end" value={data.windowEnd} />
      </FactBox>
      {data.notes ? <Callout title="Access notes" body={data.notes} /> : null}
      <CtaRow>
        <CtaButton
          href={data.trackingNumber ? appUrl(`/tracking?q=${encodeURIComponent(data.trackingNumber)}`) : appUrl("/tracking")}
          label="Open tracking hub"
        />
      </CtaRow>
    </NecoEmailLayout>
  );
}

export function AdminPickupReceived({ data }: { data: PickupEmailData }) {
  return (
    <NecoEmailLayout
      preview={`[Pickup] ${data.reference} requested by ${data.contactName}`}
      audience="admin"
      tone="warning"
      eyebrow="Pickup dispatch"
      headline={`New pickup request · ${data.reference}`}
      subhead="Assign collection courier and confirm pickup window."
    >
      <FactBox>
        <FactRow label="Contact" value={data.contactName} />
        <FactRow label="Email" value={data.email} />
        {data.phone ? <FactRow label="Phone" value={data.phone} /> : null}
        {data.trackingNumber ? <FactRow label="Tracking" value={data.trackingNumber} /> : null}
        <FactRow label="Address" value={data.address} />
        <FactRow label="Window" value={`${data.windowStart} → ${data.windowEnd}`} />
      </FactBox>
      {data.notes ? <Callout title="Access notes" body={data.notes} /> : null}
      <CtaRow>
        <CtaButton href={`mailto:${data.email}?subject=${encodeURIComponent(`Pickup confirmation ${data.reference}`)}`} label="Email requester" />
      </CtaRow>
    </NecoEmailLayout>
  );
}
