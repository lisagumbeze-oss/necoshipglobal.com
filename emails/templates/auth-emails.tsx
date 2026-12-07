import { Text } from "@react-email/components";
import { EMAIL_BRAND, FONTS, appUrl } from "../constants";
import { NecoEmailLayout } from "../layout/neco-layout";
import { CtaButton, CtaRow } from "../components/cta-button";
import { Callout } from "../components/shipment-facts";

function CodeBox({ code }: { code: string }) {
  return (
    <table
      width="100%"
      cellPadding={0}
      cellSpacing={0}
      role="presentation"
      style={{
        margin: "0 0 18px",
        backgroundColor: EMAIL_BRAND.bgLight,
        borderRadius: "12px",
        border: `2px dashed ${EMAIL_BRAND.navy}`
      }}
    >
      <tbody>
        <tr>
          <td align="center" style={{ padding: "18px 16px" }}>
            <Text
              style={{
                margin: 0,
                fontFamily: FONTS.mono,
                fontSize: "28px",
                fontWeight: 700,
                letterSpacing: "0.28em",
                color: EMAIL_BRAND.navy
              }}
            >
              {code}
            </Text>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

export function VerifyEmailCode({ name, code }: { name?: string | null; code: string }) {
  const first = name?.split(" ")[0] || "there";
  return (
    <NecoEmailLayout
      preview={`Your NecoShip verification code is ${code}`}
      audience="customer"
      tone="default"
      eyebrow="Account security"
      headline={`Verify your email, ${first}`}
      subhead="Enter the 6-digit code below to verify your NecoShip Global account. This code expires in 60 minutes."
    >
      <CodeBox code={code} />
      <CtaRow>
        <CtaButton href={appUrl("/login")} label="Sign in to NecoShip" />
      </CtaRow>
    </NecoEmailLayout>
  );
}

export function PasswordResetCode({ code }: { code: string }) {
  return (
    <NecoEmailLayout
      preview={`Your NecoShip password reset code is ${code}`}
      audience="customer"
      tone="warning"
      eyebrow="Password reset"
      headline="Reset your password"
      subhead="Use the security code below to complete your password reset. If you didn't request this, you can safely ignore this email."
    >
      <CodeBox code={code} />
      <CtaRow>
        <CtaButton href={appUrl("/forgot-password")} label="Reset password" />
      </CtaRow>
    </NecoEmailLayout>
  );
}

export function TrackingAlertSubscribedEmail({ trackingNumber }: { trackingNumber: string }) {
  return (
    <NecoEmailLayout
      preview={`Tracking alerts active for ${trackingNumber}`}
      audience="customer"
      tone="success"
      eyebrow="Tracking alerts"
      headline={`Notifications active for ${trackingNumber}`}
      subhead="You will receive branded status, location, and ETA notifications whenever this shipment is updated."
    >
      <Callout title="Tracking number" body={trackingNumber} />
      <CtaRow>
        <CtaButton href={appUrl(`/tracking?q=${encodeURIComponent(trackingNumber)}`)} label="Track shipment" />
      </CtaRow>
    </NecoEmailLayout>
  );
}

export function AdminNewUserRegistered({
  name,
  email,
  accountType
}: {
  name: string;
  email: string;
  accountType: string;
}) {
  return (
    <NecoEmailLayout
      preview={`New user registered: ${name} (${email})`}
      audience="admin"
      tone="default"
      eyebrow="Account activity"
      headline="New customer registered"
      subhead={`${name} (${email}) created a ${accountType.toLowerCase()} account.`}
    >
      <CtaRow>
        <CtaButton href={appUrl("/admin/customers")} label="View customers" />
      </CtaRow>
    </NecoEmailLayout>
  );
}
