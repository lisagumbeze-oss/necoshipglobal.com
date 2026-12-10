import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND.officialName,
    short_name: BRAND.shortName,
    description: `${BRAND.regionFocus} ${BRAND.tagline}`,
    start_url: "/",
    display: "standalone",
    background_color: BRAND.colors.surface,
    theme_color: BRAND.colors.navy,
    icons: [
      {
        src: "/brand/favicon-32.png",
        sizes: "32x32",
        type: "image/png"
      },
      {
        src: "/brand/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png"
      }
    ]
  };
}
