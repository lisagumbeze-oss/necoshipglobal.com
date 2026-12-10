import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Sora } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";
import { BRAND } from "@/lib/brand";
import { JsonLd } from "@/components/seo/json-ld";
import { organizationSchema, websiteSchema } from "@/lib/seo";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.websiteUrl),
  title: {
    default: `${BRAND.name} | ${BRAND.shortName}`,
    template: `%s | ${BRAND.name}`
  },
  description: `${BRAND.regionFocus} ${BRAND.tagline}`,
  applicationName: BRAND.name,
  authors: [{ name: BRAND.officialName, url: BRAND.websiteUrl }],
  icons: {
    icon: [{ url: BRAND.logos.favicon }, { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" }],
    apple: [{ url: BRAND.logos.appleTouchIcon, sizes: "180x180" }]
  },
  openGraph: {
    title: `${BRAND.name} — International Shipping Focused on Europe & the UK`,
    description: `${BRAND.regionFocus} ${BRAND.tagline}`,
    url: BRAND.websiteUrl,
    siteName: BRAND.officialName,
    locale: "en_GB",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — International Shipping Focused on Europe & the UK`,
    description: `${BRAND.regionFocus} ${BRAND.tagline}`
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1
    }
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sora.variable} ${dmSans.variable} ${jetbrains.variable}`}>
      <body>
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <noscript>
          <style>{`[data-animate],[data-stagger]>*{opacity:1!important;transform:none!important;}`}</style>
        </noscript>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
