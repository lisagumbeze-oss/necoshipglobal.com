"use client";

import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type PickupRow = {
  id: string;
  trackingNumber: string;
  origin: string | null;
  destination: string | null;
  scheduledStart: string;
  status: string;
};

export default function DispatchHistoryPage() {
  const [pickups, setPickups] = useState<PickupRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<PickupRow[]>("/api/admin/pickups").then((res) => {
      if (!active) return;
      if (res.ok && Array.isArray(res.data)) setPickups(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const history = pickups.filter((p) => ["COMPLETED", "CANCELLED"].includes(p.status));

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Dispatch history"
        description="Completed and cancelled dispatch records."
      />
      {loading ? (
        <Card className="p-6 text-sm text-slate-500">Loading history…</Card>
      ) : history.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          No historical dispatch records in the database.
        </Card>
      ) : (
        <div className="grid gap-3">
          {history.map((m) => (
            <Card key={m.id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <div>
                <p className="font-mono font-semibold text-brand-navy">{m.trackingNumber}</p>
                <p className="text-slate-600">
                  {m.origin || "—"} → {m.destination || "—"} · {new Date(m.scheduledStart).toLocaleString()}
                </p>
              </div>
              <Badge tone="success">{m.status}</Badge>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
