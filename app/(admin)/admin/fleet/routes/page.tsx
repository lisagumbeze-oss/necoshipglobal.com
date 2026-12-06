"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type ShipmentRow = {
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  statusCode: string;
  carrier: string;
};

export default function FleetRoutesPage() {
  const [shipments, setShipments] = useState<ShipmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<ShipmentRow[]>("/api/admin/shipments").then((res) => {
      if (!active) return;
      if (res.ok) setShipments(res.data ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const activeRoutes = shipments.filter((s) => !["DELIVERED", "CANCELLED", "RETURNED"].includes(s.statusCode));

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Fleet routes"
        description="Active transit lanes from live database shipments."
      />
      {loading ? (
        <Card className="p-6 text-sm text-slate-500">Loading routes…</Card>
      ) : activeRoutes.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">No active transit routes in the database.</Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {activeRoutes.map((r) => (
            <Card key={r.trackingNumber} className="space-y-2 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/admin/shipments/${r.trackingNumber}` as never}
                  className="font-mono font-semibold text-brand-navy hover:underline"
                >
                  {r.trackingNumber}
                </Link>
                <Badge tone="info">{r.status}</Badge>
              </div>
              <p className="text-slate-600">
                {r.origin} → {r.destination}
              </p>
              <p className="text-xs text-slate-500">Carrier: {r.carrier}</p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
