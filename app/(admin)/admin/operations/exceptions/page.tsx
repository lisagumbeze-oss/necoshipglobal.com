"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type ExceptionRow = {
  id: string;
  trackingNumber: string;
  type: string;
  priority: string;
  region: string;
  assignee: string;
  raisedAt: string;
  slaMinutes: number;
  note: string;
};

export default function OperationsExceptionsPage() {
  const [exceptions, setExceptions] = useState<ExceptionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [priority, setPriority] = useState("ALL");

  useEffect(() => {
    let active = true;
    apiFetch<ExceptionRow[]>("/api/admin/exceptions").then((res) => {
      if (!active) return;
      if (res.ok) setExceptions(res.data ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const rows = useMemo(
    () => (priority === "ALL" ? exceptions : exceptions.filter((e) => e.priority === priority)),
    [exceptions, priority]
  );

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Exception management"
        description="Active shipment exceptions and hold incidents from the database."
      />
      <select
        className="focus-ring h-11 max-w-xs rounded-input border border-slate-300 bg-white px-3 text-sm"
        aria-label="Priority filter"
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
      >
        <option value="ALL">All priorities</option>
        <option value="Critical">Critical</option>
        <option value="High">High</option>
        <option value="Normal">Normal</option>
      </select>
      <Card className="overflow-x-auto p-0">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Tracking</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Region</th>
              <th className="px-4 py-3">Assignee</th>
              <th className="px-4 py-3">SLA (min)</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Loading exceptions…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No exceptions found.
                </td>
              </tr>
            ) : (
              rows.map((e) => (
                <tr key={e.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/operations/exceptions/${e.id}` as never}
                      className="font-mono font-semibold text-brand-navy hover:underline"
                    >
                      {e.trackingNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{e.type}</td>
                  <td className="px-4 py-3">
                    <Badge tone={e.priority === "Critical" || e.priority === "High" ? "danger" : "warning"}>
                      {e.priority}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">{e.region}</td>
                  <td className="px-4 py-3">{e.assignee}</td>
                  <td className="px-4 py-3">{e.slaMinutes}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </section>
  );
}
