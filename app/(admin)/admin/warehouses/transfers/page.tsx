"use client";

import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type MovementRow = {
  id: string;
  locationCode?: string;
  trackingNumber?: string | null;
  sku?: string | null;
  direction: string;
  quantity: number;
  notes?: string | null;
  createdAt: string;
};

export default function WarehouseTransfersPage() {
  const [movements, setMovements] = useState<MovementRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ movements: MovementRow[] }>("/api/admin/warehouse").then((res) => {
      if (!active) return;
      if (res.ok) setMovements(res.data.movements ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Warehouse movements"
        description="Live inventory and parcel movements recorded in the database."
      />
      {loading ? (
        <Card className="p-6 text-sm text-slate-500">Loading movements…</Card>
      ) : movements.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          No warehouse movement records found in the database.
        </Card>
      ) : (
        <div className="grid gap-3">
          {movements.map((m) => (
            <Card key={m.id} className="space-y-1 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono font-semibold text-brand-navy">
                  {m.trackingNumber || m.sku || m.id}
                </p>
                <Badge tone="info">{m.direction}</Badge>
              </div>
              <p className="text-slate-600">
                Facility: {m.locationCode || "—"} · Qty: {m.quantity}
              </p>
              <p className="text-xs text-slate-500">
                {new Date(m.createdAt).toLocaleString()} {m.notes ? `· ${m.notes}` : ""}
              </p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
