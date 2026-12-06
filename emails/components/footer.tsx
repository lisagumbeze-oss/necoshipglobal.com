import { Link, Text } from "@react-email/components";
import { CONTACT, EMAIL_BRAND, FONTS, HUB_COUNTRIES, appUrl } from "../constants";

export function EmailFooter({ showUnsubscribe = false }: { showUnsubscribe?: boolean }) {
  const link = {
    color: EMAIL_BRAND.yellow,
    textDecoration: "none",
    fontWeight: 500
  };
  const muted = {
    color: EMAIL_BRAND.textMutedOnDark,
    textDecoration: "none"
  };

  return (
    <table width="100%" cellPadding={0} cellSpacing={0} role="presentation">
      <tbody>
        <tr>
          <td>
            <Text
              style={{
                margin: "0 0 4px",
                fontFamily: FONTS.display,
                fontSize: "15px",
                fontWeight: 700
              }}
            >
              <span style={{ color: EMAIL_BRAND.textOnDark }}>Neco</span>
              <span style={{ color: EMAIL_BRAND.yellow }}>Ship</span>{" "}
              <span style={{ color: EMAIL_BRAND.textMutedOnDark, fontWeight: 500 }}>Global</span>
            </Text>
            <Text style={{ margin: "0 0 14px", fontSize: "12px", color: EMAIL_BRAND.textMutedOnDark }}>
              Delivered Faster. Tracked Smarter. Trusted Worldwide.
            </Text>
            <Text style={{ margin: "0 0 12px", fontSize: "12px", color: EMAIL_BRAND.textMutedOnDark }}>
              <Link href={CONTACT.mailtoHref} style={link}>
                {CONTACT.email}
              </Link>
              {" · "}
              <Link href={appUrl("/tracking")} style={link}>
                Track shipment
              </Link>
              {" · "}
              <Link href={appUrl("/support")} style={link}>
                Customer support
              </Link>
            </Text>
            <Text style={{ margin: "0 0 14px", fontSize: "11px", color: EMAIL_BRAND.textMutedOnDark }}>
              Hubs: {HUB_COUNTRIES}
            </Text>
            <Text style={{ margin: 0, fontSize: "11px", color: EMAIL_BRAND.textMutedOnDark }}>
              <Link href={appUrl("/privacy")} style={muted}>
                Privacy
              </Link>
              {" · "}
              <Link href={appUrl("/terms")} style={muted}>
                Terms
              </Link>
              {showUnsubscribe ? (
                <>
                  {" · "}
                  <Link href={appUrl("/contact")} style={muted}>
                    Preferences
                  </Link>
                </>
              ) : null}
              {" · "}© {new Date().getFullYear()} {EMAIL_BRAND.officialName}
            </Text>
          </td>
        </tr>
      </tbody>
    </table>
  );
}
