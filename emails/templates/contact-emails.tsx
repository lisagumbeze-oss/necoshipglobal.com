import { Text } from "@react-email/components";
import { CONTACT, EMAIL_BRAND, FONTS, appUrl } from "../constants";
import { NecoEmailLayout } from "../layout/neco-layout";
import { CtaButton, CtaRow } from "../components/cta-button";
import { Callout } from "../components/shipment-facts";
import type { ContactEmailData } from "../types";

function IdentityRow({ label, value }: { label: string; value: string }) {
  return (
    <tr>
      <td
        style={{
          padding: "8px 0",
          width: "34%",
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
          padding: "8px 0",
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

export function CustomerContactConfirmation({ data }: { data: ContactEmailData }) {
  const first = data.name.split(" ")[0] || data.name;
  return (
    <NecoEmailLayout
      preview="We received your message — Neco Ship Global will reply shortly"
      audience="customer"
      tone="default"
      eyebrow="Message received"
      headline={`Thanks, ${first}.`}
      subhead="A member of our team will review your inquiry and reply by email shortly."
    >
      <Callout title="Your message" body={data.message} />
      <CtaRow>
        <CtaButton href={appUrl("/tracking")} label="Track a shipment" />
      </CtaRow>
      <Text style={{ margin: "0 0 12px", fontSize: "13px", color: EMAIL_BRAND.textSecondary }}>
        Support desk: {CONTACT.email}
      </Text>
    </NecoEmailLayout>
  );
}

export function AdminContactReceived({ data }: { data: ContactEmailData }) {
  return (
    <NecoEmailLayout
      preview={`New contact from ${data.name}${data.company ? ` · ${data.company}` : ""}`}
      audience="admin"
      tone="default"
      eyebrow="New inquiry"
      headline="New contact submission"
      subhead="Reply directly to the sender to respond."
    >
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
                <tbody>
                  <IdentityRow label="Name" value={data.name} />
                  <IdentityRow label="Email" value={data.email} />
                  {data.company ? <IdentityRow label="Company" value={data.company} /> : null}
                  {data.issueType ? <IdentityRow label="Topic" value={data.issueType} /> : null}
                  {data.trackingNumber ? <IdentityRow label="Tracking" value={data.trackingNumber} /> : null}
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>
      <Callout title="Message" body={data.message} />
      <CtaRow>
        <CtaButton href={`mailto:${data.email}`} label="Reply to sender" />
      </CtaRow>
    </NecoEmailLayout>
  );
}
