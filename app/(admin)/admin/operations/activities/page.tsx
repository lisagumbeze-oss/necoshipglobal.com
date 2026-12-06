"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/design-system/ui";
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

type SystemEventRow = {
  id: string;
  kind: string;
  message: string;
  createdAt: string;
};

export default function OperationsActivitiesPage() {
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [systemEvents, setSystemEvents] = useState<SystemEventRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ auditLogs: AuditLogRow[]; systemEvents: SystemEventRow[] }>("/api/admin/system-logs").then((res) => {
      if (!active) return;
      if (res.ok) {
        setAuditLogs(res.data.auditLogs ?? []);
        setSystemEvents(res.data.systemEvents ?? []);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const combined = [
    ...auditLogs.map((a) => ({
      id: `audit-${a.id}`,
      title: a.action,
      ref: `${a.entityType} · ${a.entityId}`,
      meta: `${new Date(a.createdAt).toLocaleString()} · ${a.actor}`,
      at: new Date(a.createdAt).getTime()
    })),
    ...systemEvents.map((s) => ({
      id: `sys-${s.id}`,
      title: s.kind,
      ref: "System event",
      meta: `${new Date(s.createdAt).toLocaleString()} · ${s.message}`,
      at: new Date(s.createdAt).getTime()
    }))
  ].sort((a, b) => b.at - a.at);

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Activity timeline"
        description="Live operational audit and system events recorded in the database."
      />
      {loading ? (
        <Card className="p-6 text-center text-sm text-slate-500">Loading activity…</Card>
      ) : combined.length === 0 ? (
        <Card className="p-6 text-center text-sm text-slate-500">No operational events recorded yet.</Card>
      ) : (
        <ul className="space-y-3">
          {combined.map((item) => (
            <Card key={item.id} className="space-y-1 text-sm">
              <p className="font-semibold text-brand-navy">{item.title}</p>
              <p className="font-mono text-xs text-slate-500">{item.ref}</p>
              <p className="text-slate-600">{item.meta}</p>
            </Card>
          ))}
        </ul>
      )}
    </section>
  );
}
