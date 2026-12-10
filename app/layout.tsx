import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Sora } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";
import { BRAND } from "@/lib/brand";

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
    title: BRAND.name,
    description: `${BRAND.regionFocus} ${BRAND.tagline}`,
    url: BRAND.websiteUrl,
    siteName: BRAND.officialName,
    type: "website"
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sora.variable} ${dmSans.variable} ${jetbrains.variable}`}>
      <body>
        <noscript>
          <style>{`[data-animate],[data-stagger]>*{opacity:1!important;transform:none!important;}`}</style>
        </noscript>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
