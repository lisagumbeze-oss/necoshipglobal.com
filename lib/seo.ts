import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { PUBLIC_SERVICES } from "@/lib/public-content";
import type { SOLUTIONS } from "@/lib/solutions-data";
import type { BlogPost } from "@/lib/blog-posts";

type SolutionItem = (typeof SOLUTIONS)[number];

export const SITE_URL = BRAND.websiteUrl.replace(/\/$/, "");
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function canonicalUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? `${SITE_URL}/` : `${SITE_URL}${clean}`;
}

export function buildMetadata({
  title,
  description,
  path,
  keywords,
  noIndex = false,
  ogType = "website",
  publishedTime
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
  ogType?: "website" | "article";
  publishedTime?: string;
}): Metadata {
  const url = canonicalUrl(path);
  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: url
    },
    robots: noIndex
      ? { index: false, follow: false, googleBot: { index: false, follow: false } }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-snippet": -1,
            "max-image-preview": "large",
            "max-video-preview": -1
          }
        },
    openGraph: {
      title: `${title} | ${BRAND.name}`,
      description,
      url,
      siteName: BRAND.officialName,
      locale: "en_GB",
      type: ogType,
      ...(publishedTime ? { publishedTime } : {})
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${BRAND.name}`,
      description
    }
  };
}

/* -------------------------------------------------------------------------- */
/* JSON-LD Entity Graph Builders (one source of truth, connected via @id)     */
/* -------------------------------------------------------------------------- */

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: BRAND.officialName,
    alternateName: [BRAND.name, BRAND.shortName],
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}${BRAND.logos.lockupHorizontal}`
    },
    description:
      "NecoShip Global is an international shipping and logistics company operating primarily across Europe and the United Kingdom, with air freight, ocean freight, road transport, customs coordination, and shipment tracking worldwide.",
    email: BRAND.supportEmail,
    areaServed: [
      { "@type": "Country", name: "United Kingdom" },
      { "@type": "Place", name: "Europe" },
      { "@type": "Place", name: "Worldwide" }
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: BRAND.supportEmail,
        areaServed: ["GB", "EU"],
        availableLanguage: ["English", "German", "French", "Spanish"]
      }
    ]
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: BRAND.name,
    publisher: { "@id": ORG_ID },
    inLanguage: "en"
  };
}

export function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: canonicalUrl(item.path)
    }))
  };
}

export function serviceCatalogSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${BRAND.name} Logistics Services`,
    itemListElement: PUBLIC_SERVICES.map((svc, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Service",
        name: svc.label,
        description: svc.description,
        url: `${canonicalUrl("/services")}#${svc.id}`,
        provider: { "@id": ORG_ID },
        areaServed: ["United Kingdom", "Europe", "Worldwide"]
      }
    }))
  };
}

export function solutionServiceSchema(solution: SolutionItem) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: solution.title,
    description: solution.heroDescription,
    url: canonicalUrl(`/solutions/${solution.slug}`),
    provider: { "@id": ORG_ID },
    areaServed: ["United Kingdom", "Europe", "Worldwide"],
    serviceType: solution.eyebrow
  };
}

export function faqPageSchema(faqs: ReadonlyArray<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a
      }
    }))
  };
}

export function blogPostingSchema(post: BlogPost) {
  const url = canonicalUrl(`/blog/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    articleSection: post.category,
    author: {
      "@type": "Person",
      name: post.author.name,
      jobTitle: post.author.role
    },
    publisher: { "@id": ORG_ID }
  };
}
