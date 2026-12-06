"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type ExceptionRow = {
  id: string;
  trackingNumber: string;
  type: string;
  priority: string;
  region: string;
  assignee: string;
  raisedAt: string;
  note: string;
};

export default function DeliveryAttemptsPage() {
  const [items, setItems] = useState<ExceptionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<ExceptionRow[]>("/api/admin/exceptions").then((res) => {
      if (!active) return;
      if (res.ok && Array.isArray(res.data)) setItems(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Delivery attempts"
        description="Recorded delivery attempt exceptions and follow-ups from the database."
      />
      {loading ? (
        <Card className="p-6 text-sm text-slate-500">Loading delivery attempts…</Card>
      ) : items.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          No delivery attempt incidents recorded in the database.
        </Card>
      ) : (
        <div className="grid gap-3">
          {items.map((a) => (
            <Card key={a.id} className="space-y-1 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-brand-navy">{a.type}</p>
                <div className="flex items-center gap-2">
                  <Badge tone={a.priority === "High" || a.priority === "Critical" ? "danger" : "warning"}>
                    {a.priority}
                  </Badge>
                  <Link href={`/admin/deliveries/${a.trackingNumber}` as never} className="font-mono text-brand-navy hover:underline">
                    {a.trackingNumber}
                  </Link>
                </div>
              </div>
              <p className="text-slate-600">
                {new Date(a.raisedAt).toLocaleString()} · {a.assignee} · {a.region}
              </p>
              {a.note ? <p className="text-slate-600">{a.note}</p> : null}
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
