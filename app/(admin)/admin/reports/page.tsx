"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Badge,
  Card,
  ChartContainer,
  EmptyState,
  FilterBar,
  Input,
  KpiCard,
  Tabs
} from "@/components/design-system";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";
import { hasPermission } from "@/lib/rbac";

const REPORT_TABS = [
  { id: "shipments", label: "Shipments" },
  { id: "operations", label: "Operations" },
  { id: "finance", label: "Financial" }
] as const;

type ReportTab = (typeof REPORT_TABS)[number]["id"];

type KpiData = {
  shipments: number;
  activeShipments: number;
  delivered: number;
  exceptions: number;
  openClaims: number;
  revenueTodayUsd: number;
  outstandingCents: number;
};

type ShipmentRow = {
  trackingNumber: string;
  service: string;
  destination: string;
  statusCode: string;
  createdAt: string;
  costUsd: number;
};

type InvoiceRow = {
  id: string;
  customer: string;
  amount: number;
  currency: string;
  status: string;
};

export default function AdminReportsPage() {
  const { data: session } = useSession();
  const role = session?.user?.staffRole ?? null;
  const canView = !role || hasPermission(role, "reporting.view");

  const [tab, setTab] = useState<ReportTab>("shipments");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [kpis, setKpis] = useState<KpiData>({
    shipments: 0,
    activeShipments: 0,
    delivered: 0,
    exceptions: 0,
    openClaims: 0,
    revenueTodayUsd: 0,
    outstandingCents: 0
  });
  const [shipments, setShipments] = useState<ShipmentRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!canView) return;
    let active = true;
    Promise.all([
      apiFetch<KpiData>("/api/admin/kpis"),
      apiFetch<ShipmentRow[]>("/api/admin/shipments"),
      apiFetch<{ invoices: InvoiceRow[] }>("/api/admin/finance")
    ]).then(([kpiRes, shipRes, finRes]) => {
      if (!active) return;
      if (kpiRes.ok) setKpis(kpiRes.data);
      if (shipRes.ok) setShipments(shipRes.data ?? []);
      if (finRes.ok) setInvoices(finRes.data.invoices ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [canView]);

  const filteredShipments = useMemo(() => {
    return shipments.filter((s) => {
      const dateStr = s.createdAt.slice(0, 10);
      if (from && dateStr < from) return false;
      if (to && dateStr > to) return false;
      return true;
    });
  }, [shipments, from, to]);

  const monthlySeries = useMemo(() => {
    const map = new Map<string, { count: number; revenueUsd: number }>();
    for (const s of filteredShipments) {
      const month = s.createdAt.slice(0, 7) || "Unknown";
      const prev = map.get(month) ?? { count: 0, revenueUsd: 0 };
      map.set(month, { count: prev.count + 1, revenueUsd: prev.revenueUsd + (s.costUsd || 0) });
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, v]) => ({ month, ...v }));
  }, [filteredShipments]);

  const methodRows = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of filteredShipments) {
      map.set(s.service, (map.get(s.service) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([method, count]) => ({ method, count }));
  }, [filteredShipments]);

  const destinationRows = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of filteredShipments) {
      map.set(s.destination, (map.get(s.destination) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([destination, count]) => ({ destination, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredShipments]);

  const maxShip = Math.max(...monthlySeries.map((m) => m.count), 1);
  const maxRev = Math.max(...monthlySeries.map((m) => m.revenueUsd), 1);

  if (!canView) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-6">
        <DashboardPageHeader title="Reporting & analytics" description="reporting.view permission required." />
        <EmptyState title="Access restricted" description="Your session role does not include reporting.view." />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-ns-xl space-y-6">
      <DashboardPageHeader
        title="Reporting & analytics"
        description={loading ? "Loading analytics…" : "Live database shipments, operations and finance metrics."}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total shipments" value={kpis.shipments} tone="info" />
        <KpiCard label="Exceptions & holds" value={kpis.exceptions} tone="danger" />
        <KpiCard label="Open claims" value={kpis.openClaims} tone="warning" />
        <KpiCard
          label="Outstanding AR"
          value={`$${Math.round(kpis.outstandingCents / 100).toLocaleString()}`}
          tone="default"
        />
      </div>

      <FilterBar>
        <div>
          <label className="ns-meta uppercase" htmlFor="rep-from">
            From
          </label>
          <Input id="rep-from" className="mt-1" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <label className="ns-meta uppercase" htmlFor="rep-to">
            To
          </label>
          <Input id="rep-to" className="mt-1" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </FilterBar>

      <Tabs
        items={REPORT_TABS.map((t) => ({ id: t.id, label: t.label }))}
        value={tab}
        onChange={(id) => setTab(id as ReportTab)}
      />

      {tab === "shipments" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartContainer title="Monthly shipment volume" description="Aggregated from database shipment records.">
            {monthlySeries.length === 0 ? (
              <p className="text-sm text-slate-500">No shipment data for the selected date range.</p>
            ) : (
              <div className="flex h-48 items-end gap-2" role="img" aria-label="Monthly shipment volume bars">
                {monthlySeries.map((m) => (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                    <div
                      className="w-full rounded-t bg-brand-navy/80"
                      style={{ height: `${(m.count / maxShip) * 100}%` }}
                      title={`${m.month}: ${m.count}`}
                    />
                    <span className="text-[10px] text-slate-500">{m.month}</span>
                  </div>
                ))}
              </div>
            )}
          </ChartContainer>

          <Card className="space-y-3">
            <h2 className="ns-card-title">Service breakdown</h2>
            {methodRows.length === 0 ? (
              <p className="text-sm text-slate-500">No shipments yet.</p>
            ) : (
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-ns-border text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2">Service</th>
                    <th className="py-2">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {methodRows.map((row) => (
                    <tr key={row.method} className="border-b border-ns-border last:border-0">
                      <td className="py-2">{row.method}</td>
                      <td className="py-2">{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>

          <Card className="space-y-3 lg:col-span-2">
            <h2 className="ns-card-title">Top destinations</h2>
            {destinationRows.length === 0 ? (
              <p className="text-sm text-slate-500">No destination data yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-ns-border text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-2 py-2">Destination</th>
                      <th className="px-2 py-2">Shipments</th>
                    </tr>
                  </thead>
                  <tbody>
                    {destinationRows.map((row) => (
                      <tr key={row.destination} className="border-b border-ns-border last:border-0">
                        <td className="px-2 py-2">{row.destination}</td>
                        <td className="px-2 py-2">{row.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      ) : null}

      {tab === "operations" ? (
        <Card className="space-y-3">
          <h2 className="ns-card-title">Operational summary</h2>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between border-b border-ns-border py-2">
              <span>Active shipments</span>
              <Badge tone="info">{kpis.activeShipments}</Badge>
            </li>
            <li className="flex justify-between border-b border-ns-border py-2">
              <span>Delivered</span>
              <Badge tone="success">{kpis.delivered}</Badge>
            </li>
            <li className="flex justify-between border-b border-ns-border py-2">
              <span>Exceptions & holds</span>
              <Badge tone="danger">{kpis.exceptions}</Badge>
            </li>
            <li className="flex justify-between py-2">
              <span>Open claims</span>
              <Badge tone="warning">{kpis.openClaims}</Badge>
            </li>
          </ul>
        </Card>
      ) : null}

      {tab === "finance" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartContainer title="Monthly shipment revenue (USD)" description="Summed from database shipment charges.">
            {monthlySeries.length === 0 ? (
              <p className="text-sm text-slate-500">No revenue data yet.</p>
            ) : (
              <div className="flex h-48 items-end gap-2" role="img" aria-label="Monthly revenue bars">
                {monthlySeries.map((m) => (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                    <div
                      className="w-full rounded-t bg-brand-yellow"
                      style={{ height: `${(m.revenueUsd / maxRev) * 100}%` }}
                      title={`${m.month}: $${Math.round(m.revenueUsd).toLocaleString()}`}
                    />
                    <span className="text-[10px] text-slate-500">{m.month}</span>
                  </div>
                ))}
              </div>
            )}
          </ChartContainer>

          <Card className="space-y-3">
            <h2 className="ns-card-title">Invoices</h2>
            {invoices.length === 0 ? (
              <p className="text-sm text-slate-500">No invoices recorded in the database.</p>
            ) : (
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-ns-border text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2">Reference</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((i) => (
                    <tr key={i.id} className="border-b border-ns-border last:border-0">
                      <td className="py-2 font-mono text-xs">{i.id}</td>
                      <td className="py-2">
                        <Badge tone={i.status === "Paid" ? "success" : i.status === "Overdue" ? "danger" : "warning"}>
                          {i.status}
                        </Badge>
                      </td>
                      <td className="py-2">
                        {i.currency} {i.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>
      ) : null}
    </section>
  );
}
