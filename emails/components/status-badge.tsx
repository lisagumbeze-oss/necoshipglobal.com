import { Text } from "@react-email/components";
import { FONTS, formatStatusLabel } from "../constants";

function colorsForStatus(status: string, onDark: boolean) {
  const s = status.toUpperCase();
  if (s === "DELIVERED") {
    return onDark
      ? { bg: "rgba(5, 150, 105, 0.25)", text: "#6EE7B7", border: "rgba(16, 185, 129, 0.45)" }
      : { bg: "#D1FAE5", text: "#047857", border: "#6EE7B7" };
  }
  if (s === "EXCEPTION" || s === "CANCELLED") {
    return onDark
      ? { bg: "rgba(220, 38, 38, 0.25)", text: "#FCA5A5", border: "rgba(239, 68, 68, 0.45)" }
      : { bg: "#FEE2E2", text: "#B91C1C", border: "#FCA5A5" };
  }
  if (s === "CUSTOMS_HOLD" || s === "ON_HOLD") {
    return onDark
      ? { bg: "rgba(217, 119, 6, 0.25)", text: "#FCD34D", border: "rgba(245, 158, 11, 0.45)" }
      : { bg: "#FEF3C7", text: "#B45309", border: "#FCD34D" };
  }
  return onDark
    ? { bg: "rgba(212, 167, 44, 0.18)", text: "#D4A72C", border: "rgba(212, 167, 44, 0.45)" }
    : { bg: "#EFF6FF", text: "#062853", border: "#BFDBFE" };
}

export function StatusBadge({ status, onDark = false }: { status: string; onDark?: boolean }) {
  const colors = colorsForStatus(status, onDark);
  return (
    <span
      style={{
        display: "inline-block",
        padding: "4px 10px",
        borderRadius: "999px",
        fontFamily: FONTS.mono,
        fontSize: "11px",
        fontWeight: 600,
        lineHeight: "16px",
        letterSpacing: "0.04em",
        backgroundColor: colors.bg,
        color: colors.text,
        border: `1px solid ${colors.border}`
      }}
    >
      {formatStatusLabel(status)}
    </span>
  );
}

export function AudienceBadge({ label }: { label: string }) {
  return (
    <Text
      style={{
        margin: 0,
        display: "inline-block",
        padding: "4px 10px",
        borderRadius: "999px",
        fontFamily: FONTS.mono,
        fontSize: "10px",
        fontWeight: 600,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        color: "#D4A72C",
        border: "1px solid rgba(212, 167, 44, 0.45)",
        backgroundColor: "rgba(212, 167, 44, 0.14)"
      }}
    >
      {label}
    </Text>
  );
}
