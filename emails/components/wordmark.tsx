import { Img, Link } from "@react-email/components";
import { BRAND as SITE_BRAND } from "@/lib/brand";
import { appUrl } from "../constants";

export function Wordmark({ height = 34 }: { size?: number; height?: number }) {
  return (
    <Link href={appUrl("/")} style={{ textDecoration: "none", display: "inline-block" }}>
      <Img
        src={appUrl(SITE_BRAND.logos.lockupOnDark)}
        alt={SITE_BRAND.name}
        height={height}
        style={{
          display: "block",
          height: `${height}px`,
          width: "auto",
          border: 0,
          outline: "none"
        }}
      />
    </Link>
  );
}
