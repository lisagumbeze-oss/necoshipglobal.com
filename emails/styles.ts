import { EMAIL_BRAND, FONTS } from "./constants";

export const s = {
  body: {
    margin: 0,
    padding: 0,
    backgroundColor: EMAIL_BRAND.bgCanvas,
    fontFamily: FONTS.body,
    WebkitFontSmoothing: "antialiased" as const
  },
  outerPad: {
    padding: "32px 12px 48px"
  },
  container: {
    maxWidth: "600px",
    margin: "0 auto",
    backgroundColor: EMAIL_BRAND.navyHeader,
    borderRadius: "16px",
    overflow: "hidden" as const,
    border: `1px solid ${EMAIL_BRAND.borderOnDark}`
  },
  header: {
    backgroundColor: EMAIL_BRAND.navyHeader,
    padding: "24px 32px 8px"
  },
  hero: {
    backgroundColor: EMAIL_BRAND.navyHeader,
    padding: "8px 32px 28px"
  },
  accentBar: {
    height: "4px",
    lineHeight: "4px",
    fontSize: "0"
  },
  bodyCard: {
    backgroundColor: EMAIL_BRAND.surface,
    padding: "28px 32px 24px"
  },
  footer: {
    backgroundColor: EMAIL_BRAND.navyDark,
    padding: "24px 32px 28px",
    borderTop: `1px solid ${EMAIL_BRAND.borderOnDark}`
  },
  eyebrow: {
    margin: "0 0 8px",
    fontFamily: FONTS.mono,
    fontSize: "11px",
    fontWeight: 600,
    letterSpacing: "0.16em",
    textTransform: "uppercase" as const,
    color: EMAIL_BRAND.yellow
  },
  headline: {
    margin: "0 0 10px",
    fontFamily: FONTS.display,
    fontSize: "24px",
    lineHeight: "32px",
    fontWeight: 700,
    letterSpacing: "-0.02em",
    color: EMAIL_BRAND.textOnDark
  },
  subhead: {
    margin: "0 0 16px",
    fontSize: "14px",
    lineHeight: "22px",
    color: EMAIL_BRAND.textMutedOnDark
  }
} as const;
