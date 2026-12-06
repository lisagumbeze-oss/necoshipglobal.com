"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system";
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

export default function WarehouseDispatchPrepPage() {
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

  const staging = shipments.filter((s) => ["BOOKED", "LABEL_CREATED", "PICKED_UP"].includes(s.statusCode));

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Cargo loading & dispatch prep"
        description="Active outbound shipments staged for facility dispatch."
      />
      {loading ? (
        <Card className="p-6 text-sm text-slate-500">Loading dispatch staging queue…</Card>
      ) : staging.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          No shipments currently staged for warehouse loading.
        </Card>
      ) : (
        <div className="grid gap-3">
          {staging.map((s) => (
            <Card key={s.trackingNumber} className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <div>
                <Link
                  href={`/admin/shipments/${s.trackingNumber}` as never}
                  className="font-mono font-semibold text-brand-navy hover:underline"
                >
                  {s.trackingNumber}
                </Link>
                <p className="text-slate-600">
                  {s.origin} → {s.destination} · {s.carrier}
                </p>
              </div>
              <Badge tone="info">{s.status}</Badge>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
