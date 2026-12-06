"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { OpsStatusBadge } from "@/components/operations/ops-status-badge";
import { apiFetch } from "@/lib/client-api";

type ApiShipment = {
  trackingNumber: string;
  origin: string;
  destination: string;
  weightKg: number;
  status: string;
  statusCode: string;
  currentLocation?: string;
};

export default function WarehouseIncomingPage() {
  const [shipments, setShipments] = useState<ApiShipment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<ApiShipment[]>("/api/admin/shipments").then((res) => {
      if (!active) return;
      if (res.ok) setShipments(res.data ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const incoming = shipments.filter((s) =>
    ["BOOKED", "LABEL_CREATED", "PICKED_UP", "IN_TRANSIT"].includes(s.statusCode)
  );

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Incoming shipments"
        description="Active booked and in-transit parcels arriving at facilities."
      />
      {loading ? (
        <Card className="p-6 text-center text-sm text-slate-500">Loading incoming shipments…</Card>
      ) : incoming.length === 0 ? (
        <Card className="p-6 text-center text-sm text-slate-500">No incoming parcels currently in the pipeline.</Card>
      ) : (
        <div className="grid gap-3">
          {incoming.map((s) => (
            <Card key={s.trackingNumber} className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <div>
                <Link
                  href={`/admin/operations/shipments/${s.trackingNumber}` as never}
                  className="font-mono font-semibold text-brand-navy hover:underline"
                >
                  {s.trackingNumber}
                </Link>
                <p className="text-slate-600">
                  {s.origin} → {s.destination} · {s.weightKg} kg · {s.currentLocation || "In transit"}
                </p>
              </div>
              <OpsStatusBadge label={s.status} tone="info" />
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
