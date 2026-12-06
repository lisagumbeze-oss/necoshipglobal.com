"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button, Card, Input } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { OpsStatusBadge } from "@/components/operations/ops-status-badge";
import { apiFetch } from "@/lib/client-api";

type ApiShipment = {
  id: string;
  trackingNumber: string;
  origin: string;
  destination: string;
  service: string;
  status: string;
  statusCode: string;
  carrier: string;
  weightKg: number;
  recipient: string;
};

const PAGE_SIZE = 10;

function statusTone(statusCode: string): "info" | "success" | "warning" | "danger" {
  if (statusCode === "DELIVERED") return "success";
  if (statusCode === "EXCEPTION" || statusCode === "ON_HOLD" || statusCode === "CUSTOMS_HOLD") return "danger";
  if (statusCode === "CANCELLED" || statusCode === "RETURNED") return "warning";
  return "info";
}

export default function OperationsShipmentsPage() {
  const [rowsData, setRowsData] = useState<ApiShipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(0);

  useEffect(() => {
    let active = true;
    apiFetch<ApiShipment[]>("/api/admin/shipments").then((res) => {
      if (!active) return;
      if (res.ok) setRowsData(res.data ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const statuses = useMemo(
    () => ["ALL", ...Array.from(new Set(rowsData.map((r) => r.statusCode))).sort()],
    [rowsData]
  );

  const filtered = useMemo(() => {
    const key = q.trim().toLowerCase();
    return rowsData.filter((r) => {
      if (statusFilter !== "ALL" && r.statusCode !== statusFilter) return false;
      if (!key) return true;
      return [r.trackingNumber, r.origin, r.destination, r.recipient, r.carrier].some((v) =>
        v.toLowerCase().includes(key)
      );
    });
  }, [rowsData, q, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rows = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Operational shipments"
        description="Live operational shipment processing queue from the database."
      />
      <Card className="grid gap-3 md:grid-cols-3">
        <Input
          aria-label="Search shipments"
          placeholder="Search tracking, destination, recipient…"
          value={q}
          onChange={(e) => {
            setPage(0);
            setQ(e.target.value);
          }}
          className="md:col-span-2"
        />
        <select
          className="focus-ring h-11 rounded-input border border-slate-300 bg-white px-3 text-sm"
          aria-label="Status filter"
          value={statusFilter}
          onChange={(e) => {
            setPage(0);
            setStatusFilter(e.target.value);
          }}
        >
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s === "ALL" ? "All statuses" : s.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </Card>

      {loading ? (
        <Card className="p-6 text-center text-sm text-slate-500">Loading shipments…</Card>
      ) : rows.length === 0 ? (
        <EmptyState title="No shipments" description="No shipments match these filters." />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Tracking</th>
                <th className="px-4 py-3">Recipient</th>
                <th className="px-4 py-3">Lane</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Weight</th>
                <th className="px-4 py-3">Carrier</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.trackingNumber} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/operations/shipments/${s.trackingNumber}` as never}
                      className="font-mono font-semibold text-brand-navy hover:underline"
                    >
                      {s.trackingNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{s.recipient}</td>
                  <td className="px-4 py-3">
                    {s.origin} → {s.destination}
                  </td>
                  <td className="px-4 py-3">{s.service}</td>
                  <td className="px-4 py-3">{s.weightKg} kg</td>
                  <td className="px-4 py-3">{s.carrier}</td>
                  <td className="px-4 py-3">
                    <OpsStatusBadge label={s.status} tone={statusTone(s.statusCode)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing {rows.length} of {filtered.length} · page {page + 1}/{pageCount}
        </span>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={page + 1 >= pageCount}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </section>
  );
}
