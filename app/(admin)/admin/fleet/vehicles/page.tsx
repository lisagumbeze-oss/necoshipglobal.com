"use client";

import { Card, KpiCard } from "@/components/design-system";
import { DashboardPageHeader } from "@/components/dashboard/page-header";

export default function FleetVehiclesPage() {
  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Fleet management"
        description="Registered fleet vehicles stored in the database."
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <KpiCard label="Total vehicles" value={0} tone="info" />
        <KpiCard label="Available" value={0} tone="success" />
        <KpiCard label="In maintenance" value={0} tone="warning" />
      </div>
      <Card className="p-8 text-center text-sm text-slate-500">
        No fleet vehicle records stored in the database.
      </Card>
    </section>
  );
}
