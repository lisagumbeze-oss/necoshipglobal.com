"use client";

import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type ManifestRow = {
  id?: string;
  number?: string;
  carrier?: string;
  locationCode?: string;
  status?: string;
  shipmentCount?: number;
  trackingNumbers?: string[];
  createdAt?: string;
};

export default function DispatchManifestsPage() {
  const [manifests, setManifests] = useState<ManifestRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<ManifestRow[]>("/api/admin/manifests").then((res) => {
      if (!active) return;
      if (res.ok && Array.isArray(res.data)) setManifests(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Dispatch manifests"
        description="Carrier closeout manifests from the database."
      />
      {loading ? (
        <Card className="p-6 text-sm text-slate-500">Loading manifests…</Card>
      ) : manifests.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">No dispatch manifests recorded yet.</Card>
      ) : (
        <div className="grid gap-3">
          {manifests.map((m, idx) => (
            <Card key={m.id ?? idx} className="space-y-2 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono font-semibold text-brand-navy">{m.number ?? m.id}</p>
                <Badge tone="info">{m.status ?? "CLOSED"}</Badge>
              </div>
              <p className="text-slate-600">
                Carrier: {m.carrier ?? "ALL"} · Facility: {m.locationCode ?? "—"} · Shipments: {m.shipmentCount ?? 0}
              </p>
              {m.trackingNumbers?.length ? (
                <p className="text-xs text-slate-500">Shipments: {m.trackingNumbers.join(", ")}</p>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
