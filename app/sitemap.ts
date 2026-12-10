import type { MetadataRoute } from "next";
import { canonicalUrl } from "@/lib/seo";
import { SOLUTIONS } from "@/lib/solutions-data";
import { blogPosts } from "@/lib/blog-posts";

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/services", changeFrequency: "monthly", priority: 0.9 },
  { path: "/solutions", changeFrequency: "monthly", priority: 0.9 },
  { path: "/coverage", changeFrequency: "monthly", priority: 0.85 },
  { path: "/locations", changeFrequency: "monthly", priority: 0.85 },
  { path: "/quote", changeFrequency: "monthly", priority: 0.85 },
  { path: "/tracking", changeFrequency: "weekly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.75 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.75 },
  { path: "/resources", changeFrequency: "monthly", priority: 0.7 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.75 },
  { path: "/support", changeFrequency: "monthly", priority: 0.7 },
  { path: "/transit-time", changeFrequency: "monthly", priority: 0.7 },
  { path: "/schedule-pickup", changeFrequency: "monthly", priority: 0.7 },
  { path: "/prohibited-items", changeFrequency: "yearly", priority: 0.5 },
  { path: "/dangerous-goods", changeFrequency: "yearly", priority: 0.5 },
  { path: "/developers", changeFrequency: "monthly", priority: 0.6 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/cookies", changeFrequency: "yearly", priority: 0.3 }
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: canonicalUrl(route.path),
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority
  }));

  const solutionEntries: MetadataRoute.Sitemap = SOLUTIONS.map((sol) => ({
    url: canonicalUrl(`/solutions/${sol.slug}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8
  }));

  const blogEntries: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: canonicalUrl(`/blog/${post.slug}`),
    lastModified: new Date(post.publishedAt),
    changeFrequency: "monthly",
    priority: 0.7
  }));

  return [...staticEntries, ...solutionEntries, ...blogEntries];
}
