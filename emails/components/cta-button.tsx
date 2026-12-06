import type { CSSProperties, ReactNode } from "react";
import { Button } from "@react-email/components";
import { EMAIL_BRAND, FONTS } from "../constants";

type CtaVariant = "primary" | "secondary" | "danger";

const variants: Record<CtaVariant, CSSProperties> = {
  primary: {
    backgroundColor: EMAIL_BRAND.navy,
    color: "#FFFFFF",
    border: `1px solid ${EMAIL_BRAND.navy}`
  },
  secondary: {
    backgroundColor: "#FFFFFF",
    color: EMAIL_BRAND.textPrimary,
    border: `1px solid ${EMAIL_BRAND.border}`
  },
  danger: {
    backgroundColor: EMAIL_BRAND.error,
    color: "#FFFFFF",
    border: `1px solid ${EMAIL_BRAND.error}`
  }
};

export function CtaButton({
  href,
  label,
  variant = "primary"
}: {
  href: string;
  label: string;
  variant?: CtaVariant;
}) {
  return (
    <Button
      href={href}
      style={{
        ...variants[variant],
        display: "inline-block",
        padding: "12px 22px",
        borderRadius: "8px",
        fontFamily: FONTS.body,
        fontSize: "14px",
        fontWeight: 600,
        lineHeight: "20px",
        textDecoration: "none",
        textAlign: "center"
      }}
    >
      {label}
    </Button>
  );
}

export function CtaRow({ children }: { children: ReactNode }) {
  return (
    <table width="100%" cellPadding={0} cellSpacing={0} role="presentation" style={{ margin: "4px 0 8px" }}>
      <tbody>
        <tr>
          <td align="left" style={{ padding: "0 8px 10px 0" }}>
            {children}
          </td>
        </tr>
      </tbody>
    </table>
  );
}
