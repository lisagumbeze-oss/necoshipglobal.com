"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge, Button, Card, FilterBar, FormField, SearchField, Select } from "@/components/design-system";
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

export default function DispatchQueuePage() {
  const [pickups, setPickups] = useState<PickupRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("ALL");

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

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return pickups.filter((p) => {
      if (status !== "ALL" && p.status !== status) return false;
      if (!query) return true;
      return [p.id, p.trackingNumber, p.origin ?? "", p.destination ?? ""].some((v) =>
        v.toLowerCase().includes(query)
      );
    });
  }, [pickups, q, status]);

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Dispatch board"
        description="Scheduled pickups and dispatch queue from the database."
        actions={
          <Link href={"/admin/dispatch/routes" as never}>
            <Button variant="secondary">Route plans</Button>
          </Link>
        }
      />

      <FilterBar>
        <FormField label="Search" htmlFor="dq-q" className="min-w-[14rem] flex-1">
          <SearchField
            id="dq-q"
            placeholder="Tracking number, origin, destination…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </FormField>
        <FormField label="Status" htmlFor="dq-status">
          <Select id="dq-status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="ALL">All statuses</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="DISPATCHED">Dispatched</option>
            <option value="COMPLETED">Completed</option>
          </Select>
        </FormField>
      </FilterBar>

      <Card className="overflow-x-auto p-0">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Tracking</th>
              <th className="px-4 py-3">Lane</th>
              <th className="px-4 py-3">Scheduled start</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  Loading dispatch queue…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No scheduled pickups in the database.
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-navy">
                    <Link href={`/admin/shipments/${p.trackingNumber}` as never} className="hover:underline">
                      {p.trackingNumber}
                    </Link>
                  </td>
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
