"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Button, Card, ChartContainer, KpiCard } from "@/components/design-system";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";
import { AlertTriangle, Package, Truck, Warehouse } from "lucide-react";

type KpiData = {
  shipments: number;
  activeShipments: number;
  inTransit: number;
  delivered: number;
  exceptions: number;
  openClaims: number;
};

type ShipmentRow = {
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  statusCode: string;
  service: string;
};

type ExceptionRow = {
  id: string;
  trackingNumber: string;
  type: string;
  priority: string;
  region: string;
  note: string;
};

type DriverRow = {
  id: string;
  name: string;
  status: string;
  region: string;
};

type WarehouseData = {
  locations: Array<{ id: string; code: string; name: string }>;
  movements: Array<{ id: string }>;
};

type AuditRow = {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actor: string;
  createdAt: string;
};

export function OperationsDashboardView() {
  const [kpis, setKpis] = useState<KpiData>({
    shipments: 0,
    activeShipments: 0,
    inTransit: 0,
    delivered: 0,
    exceptions: 0,
    openClaims: 0
  });
  const [shipments, setShipments] = useState<ShipmentRow[]>([]);
  const [exceptions, setExceptions] = useState<ExceptionRow[]>([]);
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [warehouse, setWarehouse] = useState<WarehouseData>({ locations: [], movements: [] });
  const [events, setEvents] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<KpiData>("/api/admin/kpis"),
      apiFetch<ShipmentRow[]>("/api/admin/shipments"),
      apiFetch<ExceptionRow[]>("/api/admin/exceptions"),
      apiFetch<DriverRow[]>("/api/admin/drivers"),
      apiFetch<WarehouseData>("/api/admin/warehouse"),
      apiFetch<{ auditLogs: AuditRow[] }>("/api/admin/system-logs")
    ]).then(([kpiRes, shipRes, excRes, drvRes, whRes, logRes]) => {
      if (!active) return;
      if (kpiRes.ok) setKpis(kpiRes.data);
      if (shipRes.ok) setShipments(shipRes.data ?? []);
      if (excRes.ok) setExceptions(excRes.data ?? []);
      if (drvRes.ok) setDrivers(drvRes.data ?? []);
      if (whRes.ok) setWarehouse({ locations: whRes.data.locations ?? [], movements: whRes.data.movements ?? [] });
      if (logRes.ok) setEvents(logRes.data.auditLogs ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const booked = shipments.filter((s) => ["BOOKED", "LABEL_CREATED"].includes(s.statusCode)).length;
  const pickedUp = shipments.filter((s) => s.statusCode === "PICKED_UP").length;
  const inTransit = shipments.filter((s) => s.statusCode === "IN_TRANSIT").length;
  const outForDelivery = shipments.filter((s) => s.statusCode === "OUT_FOR_DELIVERY").length;
  const delivered = shipments.filter((s) => s.statusCode === "DELIVERED").length;
  const holds = shipments.filter((s) => ["EXCEPTION", "ON_HOLD", "CUSTOMS_HOLD"].includes(s.statusCode)).length;
  const chartMax = Math.max(shipments.length, 1);

  const phaseRows = [
    { label: "Booked / Labeled", value: booked, tone: "bg-slate-400" },
    { label: "Picked up", value: pickedUp, tone: "bg-brand-warning" },
    { label: "In transit", value: inTransit, tone: "bg-brand-info" },
    { label: "Out for delivery", value: outForDelivery, tone: "bg-brand-yellow" },
    { label: "Delivered", value: delivered, tone: "bg-brand-success" },
    { label: "Holds & exceptions", value: holds, tone: "bg-brand-danger" }
  ];

  const onDutyDrivers = drivers.filter((d) => d.status === "On Duty").length;

  return (
    <section className="mx-auto max-w-ns-xl space-y-6">
      <DashboardPageHeader
        title="Operations control tower"
        description={loading ? "Loading operational telemetry…" : "Live logistics command overview from database records."}
        actions={
          <>
            <Link href={"/admin/dispatch/queue" as never}>
              <Button>Dispatch queue</Button>
            </Link>
            <Link href={"/admin/operations/exceptions" as never}>
              <Button variant="secondary">Exceptions</Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Active shipments" value={kpis.activeShipments} tone="info" href="/admin/operations/shipments" icon={<Package size={18} aria-hidden />} />
        <KpiCard label="In transit" value={kpis.inTransit} tone="warning" href="/admin/operations/shipments" />
        <KpiCard label="Exceptions & holds" value={kpis.exceptions} tone="danger" href="/admin/operations/exceptions" icon={<AlertTriangle size={18} aria-hidden />} />
        <KpiCard
          label="Drivers on duty"
          value={`${onDutyDrivers}/${drivers.length}`}
          tone="success"
          href="/admin/fleet/drivers"
          icon={<Truck size={18} aria-hidden />}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total shipments" value={kpis.shipments} tone="info" href="/admin/shipments" />
        <KpiCard label="Warehouse facilities" value={warehouse.locations.length} tone="warning" href="/admin/warehouses/locations" icon={<Warehouse size={18} aria-hidden />} />
        <KpiCard label="Warehouse movements" value={warehouse.movements.length} tone="default" href="/admin/warehouse" />
        <KpiCard label="Open claims" value={kpis.openClaims} tone="default" href="/admin/claims" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.9fr]">
        <ChartContainer title="Shipment pipeline" description="Live status distribution across all shipments.">
          <div className="space-y-3" role="img" aria-label="Shipment pipeline distribution">
            {phaseRows.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-brand-navy">{row.label}</span>
                  <span className="ns-meta">{row.value}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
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
            <h2 className="ns-card-title">Exception queue</h2>
            <Link href={"/admin/operations/exceptions" as never} className="text-sm font-semibold text-brand-navy hover:underline">
              Manage
            </Link>
          </div>
          {exceptions.length === 0 ? (
            <p className="ns-body">No active exception records in the database.</p>
          ) : (
            <ul className="space-y-2">
              {exceptions.slice(0, 5).map((ex) => (
                <li key={ex.id} className="rounded-input border border-ns-border px-3 py-2 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/admin/operations/exceptions/${ex.id}` as never}
                      className="font-mono font-semibold text-brand-navy hover:underline"
                    >
                      {ex.trackingNumber}
                    </Link>
                    <Badge tone="danger">{ex.priority}</Badge>
                  </div>
                  <p className="mt-1 text-slate-600">{ex.note || ex.type}</p>
                  <p className="ns-meta mt-1">{ex.region}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="ns-card-title">Recent audit events</h2>
            <Link href={"/admin/operations/activities" as never} className="text-sm font-semibold text-brand-navy hover:underline">
              All activity
            </Link>
          </div>
          {events.length === 0 ? (
            <p className="text-sm text-slate-500">No recent operational events recorded.</p>
          ) : (
            <ul className="divide-y divide-ns-border text-sm">
              {events.slice(0, 6).map((e) => (
                <li key={e.id} className="py-2.5">
                  <p className="font-medium text-brand-navy">{e.action}</p>
                  <p className="ns-meta">
                    {e.entityType} · {e.entityId} · {e.actor} · {new Date(e.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="ns-card-title">Recent shipments</h2>
            <Link href={"/admin/operations/shipments" as never} className="text-sm font-semibold text-brand-navy hover:underline">
              All shipments
            </Link>
          </div>
          {shipments.length === 0 ? (
            <p className="text-sm text-slate-500">No shipments recorded yet.</p>
          ) : (
            <ul className="divide-y divide-ns-border">
              {shipments.slice(0, 6).map((s) => (
                <li key={s.trackingNumber} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                  <div>
                    <Link
                      href={`/admin/operations/shipments/${s.trackingNumber}` as never}
                      className="font-mono font-semibold text-brand-navy hover:underline"
                    >
                      {s.trackingNumber}
                    </Link>
                    <p className="ns-meta">
                      {s.origin} → {s.destination}
                    </p>
                  </div>
                  <Badge tone={s.statusCode === "DELIVERED" ? "success" : s.statusCode === "EXCEPTION" || s.statusCode === "ON_HOLD" ? "danger" : "info"}>
                    {s.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </section>
  );
}
