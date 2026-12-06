import { Text } from "@react-email/components";
import { EMAIL_BRAND, FONTS } from "../constants";

function cityLine(place: string): { city: string; rest: string } {
  const [city, ...rest] = place.split(",").map((p) => p.trim());
  return { city: city || place, rest: rest.join(", ") };
}

export function RouteCard({ origin, destination }: { origin: string; destination: string }) {
  const from = cityLine(origin || "Origin TBC");
  const to = cityLine(destination || "Destination TBC");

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
          <td style={{ padding: "18px 20px" }}>
            <table width="100%" cellPadding={0} cellSpacing={0} role="presentation">
              <tbody>
                <tr>
                  <td width="46%" valign="top">
                    <Text
                      style={{
                        margin: "0 0 4px",
                        fontFamily: FONTS.mono,
                        fontSize: "10px",
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: EMAIL_BRAND.textSecondary
                      }}
                    >
                      Origin
                    </Text>
                    <Text
                      style={{
                        margin: 0,
                        fontFamily: FONTS.display,
                        fontSize: "15px",
                        fontWeight: 600,
                        lineHeight: "20px",
                        color: EMAIL_BRAND.textPrimary
                      }}
                    >
                      {from.city}
                    </Text>
                    {from.rest ? (
                      <Text style={{ margin: "2px 0 0", fontSize: "12px", color: EMAIL_BRAND.textSecondary }}>
                        {from.rest}
                      </Text>
                    ) : null}
                  </td>
                  <td width="8%" align="center" valign="middle">
                    <Text
                      style={{
                        margin: 0,
                        fontSize: "18px",
                        color: EMAIL_BRAND.navy,
                        lineHeight: "18px"
                      }}
                    >
                      →
                    </Text>
                  </td>
                  <td width="46%" align="right" valign="top">
                    <Text
                      style={{
                        margin: "0 0 4px",
                        fontFamily: FONTS.mono,
                        fontSize: "10px",
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: EMAIL_BRAND.textSecondary
                      }}
                    >
                      Destination
                    </Text>
                    <Text
                      style={{
                        margin: 0,
                        fontFamily: FONTS.display,
                        fontSize: "15px",
                        fontWeight: 600,
                        lineHeight: "20px",
                        color: EMAIL_BRAND.textPrimary
                      }}
                    >
                      {to.city}
                    </Text>
                    {to.rest ? (
                      <Text style={{ margin: "2px 0 0", fontSize: "12px", color: EMAIL_BRAND.textSecondary }}>
                        {to.rest}
                      </Text>
                    ) : null}
                  </td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
      </tbody>
    </table>
  );
}
