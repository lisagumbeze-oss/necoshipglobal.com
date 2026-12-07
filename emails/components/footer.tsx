import { Img, Link, Text } from "@react-email/components";
import { BRAND as SITE_BRAND } from "@/lib/brand";
import { CONTACT, EMAIL_BRAND, HUB_COUNTRIES, appUrl } from "../constants";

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
            <Img
              src={appUrl(SITE_BRAND.logos.lockupOnDark)}
              alt={SITE_BRAND.name}
              height={26}
              style={{
                display: "block",
                height: "26px",
                width: "auto",
                margin: "0 0 8px",
                border: 0
              }}
            />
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
              <Link href={appUrl("/?legal=privacy")} style={muted}>
                Privacy
              </Link>
              {" · "}
              <Link href={appUrl("/?legal=terms")} style={muted}>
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
