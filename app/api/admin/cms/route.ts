import { jsonOk, requirePermission } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { memoryStore } from "@/lib/repository/memory-store";

export async function GET(request: Request) {
  const { error } = await requirePermission("content.view");
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").toLowerCase();
  const status = searchParams.get("status");

  if (isDatabaseConfigured()) {
    try {
      const [dbPromos, dbPosts] = await Promise.all([
        prisma.promoCode.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } })
      ]);

      let promos = dbPromos.map((p) => ({
        id: p.id,
        code: p.code,
        kind: (p.percentOff != null ? "% Off" : p.freeService ? "Free Service" : "$ Off") as
          | "% Off"
          | "$ Off"
          | "Free Service",
        value: Number(p.percentOff ?? (p.amountOffCents ?? 0) / 100),
        expiry: p.expiresAt ? p.expiresAt.toISOString().slice(0, 10) : "—",
        usageLimit: p.maxUses ?? 0,
        used: p.usedCount,
        status: (p.active ? "Active" : "Draft") as "Draft" | "Active" | "Expired"
      }));

      if (q) promos = promos.filter((p) => `${p.code} ${p.kind}`.toLowerCase().includes(q));
      if (status && status !== "All") promos = promos.filter((p) => p.status === status);

      const posts = dbPosts.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt ?? "",
        category: p.category ?? "",
        status: p.publishedAt ? "published" : "draft",
        publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null
      }));

      return jsonOk({ promos, posts });
    } catch {
      /* fallback below */
    }
  }

  let promos = memoryStore.promos.map((p) => ({
    id: String(p.id),
    code: String(p.code),
    kind: (p.percentOff != null ? "% Off" : "$ Off") as "% Off" | "$ Off" | "Free Service",
    value: Number(p.percentOff ?? Number(p.amountOffCents ?? 0) / 100),
    expiry: String(p.expiresAt ?? "—"),
    usageLimit: Number(p.maxUses ?? 0),
    used: Number(p.usedCount ?? 0),
    status: (p.active ? "Active" : "Draft") as "Draft" | "Active" | "Expired"
  }));
  if (q) promos = promos.filter((p) => `${p.code} ${p.kind}`.toLowerCase().includes(q));
  if (status && status !== "All") promos = promos.filter((p) => p.status === status);

  return jsonOk({ promos, posts: [] });
}
