import { Text } from "@react-email/components";
import { EMAIL_BRAND, FONTS } from "../constants";

export function ProgressBar({
  progress,
  accent = EMAIL_BRAND.navy
}: {
  progress: number;
  accent?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(progress)));
  const rest = 100 - pct;

  return (
    <table width="100%" cellPadding={0} cellSpacing={0} role="presentation" style={{ margin: "0 0 18px" }}>
      <tbody>
        <tr>
          <td>
            <table width="100%" cellPadding={0} cellSpacing={0} role="presentation">
              <tbody>
                <tr>
                  <td>
                    <Text
                      style={{
                        margin: 0,
                        fontFamily: FONTS.mono,
                        fontSize: "10px",
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: EMAIL_BRAND.textSecondary
                      }}
                    >
                      Progress
                    </Text>
                  </td>
                  <td align="right">
                    <Text
                      style={{
                        margin: 0,
                        fontFamily: FONTS.mono,
                        fontSize: "12px",
                        fontWeight: 600,
                        color: EMAIL_BRAND.textPrimary
                      }}
                    >
                      {pct}%
                    </Text>
                  </td>
                </tr>
              </tbody>
            </table>
            <table
              width="100%"
              cellPadding={0}
              cellSpacing={0}
              role="presentation"
              style={{ marginTop: "6px", borderRadius: "999px", overflow: "hidden" }}
            >
              <tbody>
                <tr>
                  {pct > 0 ? (
                    <td
                      width={`${pct}%`}
                      height={8}
                      style={{
                        backgroundColor: accent,
                        height: "8px",
                        fontSize: 0,
                        lineHeight: "8px"
                      }}
                    >
                      &nbsp;
                    </td>
                  ) : null}
                  {rest > 0 ? (
                    <td
                      width={`${rest}%`}
                      height={8}
                      style={{
                        backgroundColor: EMAIL_BRAND.border,
                        height: "8px",
                        fontSize: 0,
                        lineHeight: "8px"
                      }}
                    >
                      &nbsp;
                    </td>
                  ) : null}
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
      </tbody>
    </table>
  );
}
