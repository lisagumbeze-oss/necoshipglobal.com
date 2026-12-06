import { appUrl } from "../constants";
import { NecoEmailLayout } from "../layout/neco-layout";
import { CtaButton, CtaRow } from "../components/cta-button";
import { Callout } from "../components/shipment-facts";

export function AdminEmailDeliveryFailed({
  template,
  recipient,
  trackingNumber,
  errorMessage
}: {
  template: string;
  recipient: string;
  trackingNumber?: string;
  errorMessage?: string;
}) {
  return (
    <NecoEmailLayout
      preview="A transactional email failed to send"
      audience="admin"
      tone="danger"
      eyebrow="Delivery failure"
      headline="Transactional email failed"
      subhead="Check Resend domain verification, recipient email, and error details below."
    >
      <Callout title="Template" body={template} tone="danger" />
      <Callout title="Recipient" body={recipient} />
      {trackingNumber ? <Callout title="Tracking" body={trackingNumber} /> : null}
      {errorMessage ? <Callout title="Error" body={errorMessage} tone="danger" /> : null}
      <CtaRow>
        <CtaButton href={appUrl("/admin/dashboard")} label="Open admin" variant="danger" />
      </CtaRow>
    </NecoEmailLayout>
  );
}
