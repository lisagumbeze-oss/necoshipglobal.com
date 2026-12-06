import { Text } from "@react-email/components";
import { EMAIL_BRAND, FONTS, formatStatusLabel } from "../constants";
import type { ShipmentEmailData } from "../types";

function displayValue(value: unknown): string {
  if (value == null || value === "") return "TBC";
  return String(value);
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <td width="50%" valign="top" style={{ padding: "0 6px 10px" }}>
      <table
        width="100%"
        cellPadding={0}
        cellSpacing={0}
        role="presentation"
        style={{
          backgroundColor: EMAIL_BRAND.bgLight,
          borderRadius: "10px",
          border: `1px solid ${EMAIL_BRAND.border}`
        }}
      >
        <tbody>
          <tr>
            <td style={{ padding: "12px 14px" }}>
              <Text
                style={{
                  margin: "0 0 3px",
                  fontFamily: FONTS.mono,
                  fontSize: "10px",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: EMAIL_BRAND.textSecondary
                }}
              >
                {label}
              </Text>
              <Text
                style={{
                  margin: 0,
                  fontFamily: FONTS.display,
                  fontSize: "13px",
                  fontWeight: 600,
                  lineHeight: "18px",
                  color: EMAIL_BRAND.textPrimary
                }}
              >
                {value}
              </Text>
            </td>
          </tr>
        </tbody>
      </table>
    </td>
  );
}

export function MetricGrid({
  shipment,
  extra
}: {
  shipment: ShipmentEmailData;
  extra?: Array<{ label: string; value: string }>;
}) {
  const items = [
    { label: "Cargo / Item", value: displayValue(shipment.itemName) },
    { label: "Service", value: formatStatusLabel(shipment.serviceType) },
    { label: "Carrier", value: displayValue(shipment.carrier) },
    { label: "ETA", value: displayValue(shipment.eta) },
    ...(extra ?? []).map((item) => ({ label: item.label, value: displayValue(item.value) }))
  ];

  const rows: Array<typeof items> = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }

  return (
    <table width="100%" cellPadding={0} cellSpacing={0} role="presentation" style={{ margin: "0 0 8px" }}>
      <tbody>
        {rows.map((row, idx) => (
          <tr key={idx}>
            {row.map((item) => (
              <Metric key={item.label} label={item.label} value={item.value} />
            ))}
            {row.length === 1 ? <td width="50%" /> : null}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Callout({
  title,
  body,
  tone = "default"
}: {
  title: string;
  body: string;
  tone?: "default" | "danger";
}) {
  const border = tone === "danger" ? EMAIL_BRAND.error : EMAIL_BRAND.navy;
  const bg = tone === "danger" ? "#FEF2F2" : EMAIL_BRAND.bgLight;

  return (
    <table
      width="100%"
      cellPadding={0}
      cellSpacing={0}
      role="presentation"
      style={{
        margin: "0 0 18px",
        backgroundColor: bg,
        borderRadius: "10px",
        borderLeft: `4px solid ${border}`
      }}
    >
      <tbody>
        <tr>
          <td style={{ padding: "12px 16px" }}>
            <Text
              style={{
                margin: "0 0 4px",
                fontFamily: FONTS.mono,
                fontSize: "10px",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: tone === "danger" ? EMAIL_BRAND.error : EMAIL_BRAND.textSecondary
              }}
            >
              {title}
            </Text>
            <Text
              style={{
                margin: 0,
                fontSize: "14px",
                lineHeight: "20px",
                color: EMAIL_BRAND.textPrimary,
                whiteSpace: "pre-wrap"
              }}
            >
              {body}
            </Text>
          </td>
        </tr>
      </tbody>
    </table>
  );
}
