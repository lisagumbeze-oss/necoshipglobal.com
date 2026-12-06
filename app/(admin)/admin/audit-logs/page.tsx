"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge, Card, Input } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type AuditLogRow = {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actor: string;
  createdAt: string;
};

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<{ auditLogs: AuditLogRow[] }>("/api/admin/system-logs").then((res) => {
      if (!active) return;
      if (res.ok) setLogs(res.data.auditLogs ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return logs;
    return logs.filter((a) =>
      [a.id, a.actor, a.action, a.entityType, a.entityId].some((v) => v.toLowerCase().includes(query))
    );
  }, [logs, q]);

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <DashboardPageHeader
        title="Audit logs"
        description="Live platform activity records persisted to the database."
      />

      <Card>
        <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="aud-q">
          Search audit trail
        </label>
        <Input
          id="aud-q"
          className="mt-1"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Actor, action, entity…"
        />
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">Target ID</th>
              <th className="px-4 py-3">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Loading audit logs…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No audit log entries recorded yet.
                </td>
              </tr>
            ) : (
              rows.map((a) => (
                <tr key={a.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-brand-navy">
                    <Badge tone="info">{a.action}</Badge>
                  </td>
                  <td className="px-4 py-3">{a.actor}</td>
                  <td className="px-4 py-3">{a.entityType}</td>
                  <td className="px-4 py-3 font-mono text-xs">{a.entityId}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{new Date(a.createdAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </section>
  );
}
