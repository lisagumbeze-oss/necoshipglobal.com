import { Text } from "@react-email/components";
import { EMAIL_BRAND, FONTS } from "../constants";

export function Wordmark({ size = 20 }: { size?: number }) {
  return (
    <Text
      style={{
        margin: 0,
        fontFamily: FONTS.display,
        fontSize: `${size}px`,
        fontWeight: 700,
        lineHeight: `${size + 6}px`,
        letterSpacing: "-0.02em"
      }}
    >
      <span style={{ color: EMAIL_BRAND.textOnDark }}>Neco</span>
      <span style={{ color: EMAIL_BRAND.yellow }}>Ship</span>
      <span style={{ color: EMAIL_BRAND.textMutedOnDark, fontWeight: 500, fontSize: `${Math.max(12, size - 6)}px` }}>
        {" "}Global
      </span>
    </Text>
  );
}
