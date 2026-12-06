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

export default function FleetAssignmentsPage() {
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

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Driver & pickup assignments"
        description="Live pickup and dispatch assignments stored in the database."
      />

      <Card className="overflow-x-auto p-0">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Tracking</th>
              <th className="px-4 py-3">Route</th>
              <th className="px-4 py-3">Scheduled</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  Loading assignments…
                </td>
              </tr>
            ) : pickups.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No pickup assignments in the database.
                </td>
              </tr>
            ) : (
              pickups.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-navy">{p.trackingNumber}</td>
                  <td className="px-4 py-3">
                    {p.origin || "—"} → {p.destination || "—"}
                  </td>
                  <td className="px-4 py-3">{new Date(p.scheduledStart).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <Badge tone="info">{p.status}</Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </section>
  );
}
