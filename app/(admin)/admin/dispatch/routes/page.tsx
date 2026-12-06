"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Button, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type ShipmentRow = {
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  statusCode: string;
  service: string;
};

export default function DispatchRoutesPage() {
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
        title="Dispatch route plans"
        description="Active shipment corridors currently in dispatch or transit."
        actions={
          <Link href={"/admin/dispatch/queue" as never}>
            <Button variant="secondary">Dispatch board</Button>
          </Link>
        }
      />

      {loading ? (
        <Card className="p-6 text-sm text-slate-500">Loading active routes…</Card>
      ) : activeRoutes.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          No active dispatch routes in the database.
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {activeRoutes.map((s) => (
            <Card key={s.trackingNumber} className="space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <Link
                  href={`/admin/shipments/${s.trackingNumber}` as never}
                  className="font-mono font-semibold text-brand-navy hover:underline"
                >
                  {s.trackingNumber}
                </Link>
                <Badge tone="info">{s.status}</Badge>
              </div>
              <p className="text-slate-600">
                {s.origin} → {s.destination} · {s.service}
              </p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
