"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type PostRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  status: string;
  publishedAt: string | null;
};

export default function AdminContentPage() {
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<{ posts: PostRow[] }>("/api/admin/cms").then((res) => {
      if (!active) return;
      if (res.ok) {
        const list = res.data.posts ?? [];
        setPosts(list);
        if (list[0]?.id) setSelected(list[0].id);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const entry = posts.find((e) => e.id === selected) ?? posts[0];

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <DashboardPageHeader
        title="Website content management"
        description="Published blog posts and announcements stored in the database."
        actions={
          <Link href={"/admin/cms" as never} className="text-sm font-semibold text-brand-navy hover:underline">
            CMS & Promotions
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card className="overflow-x-auto p-0">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Published</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    Loading content…
                  </td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    No blog or content entries found in the database.
                  </td>
                </tr>
              ) : (
                posts.map((e) => (
                  <tr
                    key={e.id}
                    className={`cursor-pointer border-b border-slate-100 ${selected === e.id ? "bg-slate-50" : ""}`}
                    onClick={() => setSelected(e.id)}
                  >
                    <td className="px-4 py-3">{e.category || "General"}</td>
                    <td className="px-4 py-3 font-medium text-brand-navy">{e.title}</td>
                    <td className="px-4 py-3">
                      <Badge tone={e.status === "published" ? "success" : "warning"}>{e.status}</Badge>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {e.publishedAt ? new Date(e.publishedAt).toLocaleDateString() : "Draft"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>

        {entry ? (
          <Card className="h-fit space-y-3 text-sm">
            <h2 className="font-semibold text-brand-navy">{entry.title}</h2>
            <p className="text-xs text-slate-500">
              /{entry.slug} · {entry.category || "General"}
            </p>
            <p className="text-slate-700">{entry.excerpt || "No excerpt recorded."}</p>
          </Card>
        ) : null}
      </div>
    </section>
  );
}
