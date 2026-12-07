"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, ButtonLink, Card, ChartContainer, KpiCard } from "@/components/design-system";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";
import {
  Building2,
  FileWarning,
  Package,
  ShieldAlert,
  Users
} from "lucide-react";

type AdminKpisPayload = {
  customers: number;
  organizations: number;
  staffActive: number;
  shipments: number;
  activeShipments: number;
  delivered: number;
  exceptions: number;
  openClaims: number;
  activeTickets: number;
  revenueTodayUsd: number;
  outstandingCents: number;
  recentAuditLogs: Array<{
    id: string;
    action: string;
    entityType?: string | null;
    entityId?: string | null;
    actor: string;
    createdAt: string;
  }>;
  exceptionShipments: Array<{
    trackingNumber: string;
    origin?: string | null;
    destination?: string | null;
    recipientName?: string | null;
    status: string;
  }>;
};

const EMPTY_KPIS: AdminKpisPayload = {
  customers: 0,
  organizations: 0,
  staffActive: 0,
  shipments: 0,
  activeShipments: 0,
  delivered: 0,
  exceptions: 0,
  openClaims: 0,
  activeTickets: 0,
  revenueTodayUsd: 0,
  outstandingCents: 0,
  recentAuditLogs: [],
  exceptionShipments: []
};

export function AdminDashboardView() {
  const [kpis, setKpis] = useState<AdminKpisPayload>(EMPTY_KPIS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void apiFetch<AdminKpisPayload>("/api/admin/kpis").then((res) => {
      if (cancelled) return;
      setLoading(false);
      if (res.ok && res.data) {
        setKpis(res.data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const chartMax = Math.max(kpis.shipments, 1);
  const shipmentMix = [
    { label: "Active", value: kpis.activeShipments, tone: "bg-brand-info" },
    { label: "Delivered", value: kpis.delivered, tone: "bg-brand-success" },
    { label: "Exceptions / Holds", value: kpis.exceptions, tone: "bg-brand-danger" }
  ];

  const outstandingLabel = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(kpis.outstandingCents / 100);

  return (
    <section className="mx-auto max-w-ns-xl space-y-6">
      <DashboardPageHeader
        title="Administrator overview"
        description={
          loading
            ? "Loading live database metrics…"
            : "Live operational, customer, and financial metrics from your database."
        }
        actions={
          <>
            <ButtonLink href="/admin/shipments/create" variant="secondary">
              New shipment
            </ButtonLink>
            <ButtonLink href="/admin/shipments">Shipments</ButtonLink>
            <ButtonLink href="/admin/live-operations" variant="ghost">
              Live map
            </ButtonLink>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Customers" value={kpis.customers} hint="Registered customer accounts" tone="info" icon={<Users size={18} aria-hidden />} />
        <KpiCard label="Organizations" value={kpis.organizations} hint="Corporate accounts" tone="info" icon={<Building2 size={18} aria-hidden />} />
        <KpiCard label="Active staff" value={kpis.staffActive} hint="Staff accounts in database" tone="success" />
        <KpiCard label="Total shipments" value={kpis.shipments} hint="Database shipment records" tone="info" icon={<Package size={18} aria-hidden />} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Open exceptions" value={kpis.exceptions} hint="Exception & hold shipments" tone="danger" icon={<ShieldAlert size={18} aria-hidden />} />
        <KpiCard label="Open claims" value={kpis.openClaims} hint="Submitted or under review" tone="warning" icon={<FileWarning size={18} aria-hidden />} />
        <KpiCard label="Open tickets" value={kpis.activeTickets} hint="Active support queue" tone="warning" />
        <KpiCard label="Outstanding AR" value={outstandingLabel} hint="Due & overdue invoices" tone="default" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <ChartContainer
          title="Operational summary"
          description="Live shipment status breakdown from the database."
        >
          <div className="space-y-3" role="img" aria-label="Live shipment status mix">
            {shipmentMix.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-brand-navy dark:text-white">{row.label}</span>
                  <span className="ns-meta">{row.value}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full ${row.tone}`}
                    style={{ width: `${row.value ? Math.max(8, (row.value / chartMax) * 100) : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartContainer>

        <Card className="space-y-3 border-l-4 border-l-brand-danger">
          <div className="flex items-center justify-between gap-2">
            <h2 className="ns-card-title">Administrative alerts</h2>
            <Badge tone={kpis.exceptions > 0 ? "danger" : "success"}>
              {kpis.exceptions > 0 ? "Action needed" : "Clear"}
            </Badge>
          </div>
          <ul className="space-y-2 text-sm">
            <li className="rounded-input border border-ns-border px-3 py-2">
              <p className="font-semibold text-brand-navy dark:text-white">{kpis.openClaims} open claims</p>
              <p className="ns-meta">Claims awaiting review</p>
            </li>
            <li className="rounded-input border border-ns-border px-3 py-2">
              <p className="font-semibold text-brand-navy dark:text-white">{kpis.activeTickets} open tickets</p>
              <p className="ns-meta">Customer support queue</p>
            </li>
            <li className="rounded-input border border-ns-border px-3 py-2">
              <p className="font-semibold text-brand-navy dark:text-white">{kpis.exceptions} hold / exception shipments</p>
              <p className="ns-meta">Requires operational follow-up</p>
            </li>
          </ul>
          <div className="flex flex-wrap gap-3">
            <Link href={"/admin/shipments" as never} className="text-sm font-semibold text-brand-navy hover:underline dark:text-brand-yellow">
              Shipments
            </Link>
            <Link href={"/admin/customers" as never} className="text-sm font-semibold text-brand-navy hover:underline dark:text-brand-yellow">
              Customers
            </Link>
            <Link href={"/admin/live-operations" as never} className="text-sm font-semibold text-brand-navy hover:underline dark:text-brand-yellow">
              Live map
            </Link>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="ns-card-title">Recent activities</h2>
            <Link href={"/admin/audit-logs" as never} className="text-sm font-semibold text-brand-navy hover:underline dark:text-brand-yellow">
              Audit logs
            </Link>
          </div>
          {kpis.recentAuditLogs.length === 0 ? (
            <p className="text-sm text-slate-500">No audit events recorded yet.</p>
          ) : (
            <ul className="divide-y divide-ns-border text-sm">
              {kpis.recentAuditLogs.map((a) => (
                <li key={a.id} className="py-2.5">
                  <p className="font-medium text-brand-navy dark:text-white">{a.action}</p>
                  <p className="ns-meta">
                    {a.actor} · {a.entityType ?? "System"} · {new Date(a.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="ns-card-title">Exception & hold summary</h2>
            <Link href={"/admin/shipments" as never} className="text-sm font-semibold text-brand-navy hover:underline dark:text-brand-yellow">
              View shipments
            </Link>
          </div>
          {kpis.exceptionShipments.length === 0 ? (
            <p className="text-sm text-slate-500">No shipments currently in exception or hold status.</p>
          ) : (
            <ul className="divide-y divide-ns-border text-sm">
              {kpis.exceptionShipments.map((s) => (
                <li key={s.trackingNumber} className="flex items-center justify-between gap-2 py-2.5">
                  <div>
                    <Link href={`/admin/shipments/${s.trackingNumber}` as never} className="font-mono font-semibold text-brand-navy hover:underline dark:text-brand-yellow">
                      {s.trackingNumber}
                    </Link>
                    <p className="ns-meta">
                      {s.recipientName ?? "—"} · {s.origin ?? "—"} → {s.destination ?? "—"}
                    </p>
                  </div>
                  <Badge tone="danger">{s.status.replaceAll("_", " ")}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </section>
  );
}
