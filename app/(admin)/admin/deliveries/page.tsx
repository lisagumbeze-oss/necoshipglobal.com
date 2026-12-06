"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Card, KpiCard } from "@/components/design-system";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type ShipmentRow = {
  trackingNumber: string;
  origin: string;
  destination: string;
  recipient: string;
  status: string;
  statusCode: string;
  carrier: string;
};

export default function DeliveriesOverviewPage() {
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

  const counts = {
    pending: shipments.filter((s) => ["BOOKED", "LABEL_CREATED"].includes(s.statusCode)).length,
    assigned: shipments.filter((s) => ["PICKED_UP", "IN_TRANSIT"].includes(s.statusCode)).length,
    out: shipments.filter((s) => s.statusCode === "OUT_FOR_DELIVERY").length,
    delivered: shipments.filter((s) => s.statusCode === "DELIVERED").length,
    exceptions: shipments.filter((s) => ["EXCEPTION", "ON_HOLD", "CUSTOMS_HOLD"].includes(s.statusCode)).length
  };

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Delivery management"
        description={loading ? "Loading deliveries…" : "Live last-mile delivery status board from database shipments."}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard label="Pending dispatch" value={counts.pending} tone="default" />
        <KpiCard label="In transit" value={counts.assigned} tone="info" />
        <KpiCard label="Out for delivery" value={counts.out} tone="warning" />
        <KpiCard label="Delivered" value={counts.delivered} tone="success" />
        <KpiCard label="Exceptions & holds" value={counts.exceptions} tone="danger" />
      </div>

      <Card className="flex flex-wrap gap-2 text-sm">
        {[
          { href: "/admin/deliveries/assigned", label: "Assigned / In Transit" },
          { href: "/admin/deliveries/out-for-delivery", label: "Out for delivery" },
          { href: "/admin/deliveries/completed", label: "Completed" },
          { href: "/admin/deliveries/attempts", label: "Attempts" },
          { href: "/admin/deliveries/failed", label: "Failed / Exceptions" }
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href as never}
            className="focus-ring rounded-input border border-ns-border px-3 py-2 font-semibold text-brand-navy hover:bg-brand-surface-muted"
          >
            {item.label}
          </Link>
        ))}
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Tracking</th>
              <th className="px-4 py-3">Recipient</th>
              <th className="px-4 py-3">Lane</th>
              <th className="px-4 py-3">Carrier</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Loading…
                </td>
              </tr>
            ) : shipments.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No delivery shipments in the database.
                </td>
              </tr>
            ) : (
              shipments.slice(0, 20).map((s) => (
                <tr key={s.trackingNumber} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-navy">
                    <Link href={`/admin/deliveries/${s.trackingNumber}` as never} className="hover:underline">
                      {s.trackingNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{s.recipient}</td>
                  <td className="px-4 py-3">
                    {s.origin} → {s.destination}
                  </td>
                  <td className="px-4 py-3">{s.carrier}</td>
                  <td className="px-4 py-3">
                    <Badge tone={s.statusCode === "DELIVERED" ? "success" : s.statusCode === "EXCEPTION" ? "danger" : "info"}>
                      {s.status}
                    </Badge>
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
