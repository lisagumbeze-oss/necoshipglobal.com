"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type KpiData = {
  shipments: number;
  inTransit: number;
  exceptions: number;
};

export default function OperationsReportsPage() {
  const [kpis, setKpis] = useState<KpiData>({ shipments: 0, inTransit: 0, exceptions: 0 });
  const [driverCount, setDriverCount] = useState(0);
  const [warehouseCount, setWarehouseCount] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<KpiData>("/api/admin/kpis"),
      apiFetch<unknown[]>("/api/admin/drivers"),
      apiFetch<{ locations: unknown[] }>("/api/admin/warehouse")
    ]).then(([kpiRes, drvRes, whRes]) => {
      if (!active) return;
      if (kpiRes.ok) setKpis(kpiRes.data);
      if (drvRes.ok && Array.isArray(drvRes.data)) setDriverCount(drvRes.data.length);
      if (whRes.ok && Array.isArray(whRes.data.locations)) setWarehouseCount(whRes.data.locations.length);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Operations reports"
        description="Live operational metrics aggregated from database records."
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total shipments", value: kpis.shipments },
          { label: "In transit", value: kpis.inTransit },
          { label: "Exceptions & holds", value: kpis.exceptions },
          { label: "Warehouse facilities", value: warehouseCount }
        ].map((i) => (
          <Card key={i.label} className="space-y-1">
            <p className="text-xs font-semibold uppercase text-slate-500">{i.label}</p>
            <p className="font-display text-3xl font-bold text-brand-navy">{i.value}</p>
          </Card>
        ))}
      </div>
      <Card className="space-y-2 text-sm">
        <h2 className="font-semibold text-brand-navy">Fleet & warehouse summary</h2>
        <p className="text-slate-600">Registered drivers in database: {driverCount}</p>
        <p className="text-slate-600">Registered warehouse facilities: {warehouseCount}</p>
      </Card>
    </section>
  );
}
