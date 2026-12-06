"use client";

import dynamic from "next/dynamic";
import { Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";

const Globe3DCanvas = dynamic(
  () => import("@/components/admin/globe-3d").then((m) => m.Globe3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[64vh] min-h-[380px] items-center justify-center rounded-card border border-ns-border bg-[#041730] text-sm text-slate-300">
        Loading interactive 3D globe…
      </div>
    )
  }
);

export default function AdminGlobePage() {
  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <DashboardPageHeader
        title="3D Network Globe"
        description="Interactive global lane topology across LAX, ORD, FRA, DXB, SIN, TYO, and SYD hubs."
      />

      <Globe3DCanvas />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="text-center">
          <p className="font-display text-2xl font-bold text-brand-navy">2.4M</p>
          <p className="text-xs text-slate-500">Monthly Tracked Shipments</p>
        </Card>
        <Card className="text-center">
          <p className="font-display text-2xl font-bold text-emerald-700">120+</p>
          <p className="text-xs text-slate-500">Countries Covered</p>
        </Card>
        <Card className="text-center">
          <p className="font-display text-2xl font-bold text-amber-600">99.97%</p>
          <p className="text-xs text-slate-500">Platform SLA</p>
        </Card>
      </div>
    </section>
  );
}
