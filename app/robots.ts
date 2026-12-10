import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

const PRIVATE_PATHS = [
  "/admin",
  "/admin-preview",
  "/api",
  "/login",
  "/register",
  "/forgot-password",
  "/two-factor",
  "/recipient",
  "/booking-confirmation",
  "/maintenance"
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_PATHS
      },
      // Explicitly allow major search & AI retrieval crawlers for GEO visibility
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "Perplexity-User",
          "Claude-SearchBot",
          "Claude-User"
        ],
        allow: "/",
        disallow: PRIVATE_PATHS
      }
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL
  };
}
