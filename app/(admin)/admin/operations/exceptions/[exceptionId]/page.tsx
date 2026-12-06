"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge, Button, Card } from "@/components/design-system/ui";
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

export default function ExceptionDetailPage() {
  const params = useParams<{ exceptionId: string }>();
  const [items, setItems] = useState<ExceptionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<ExceptionRow[]>("/api/admin/exceptions").then((res) => {
      if (!active) return;
      if (res.ok) setItems(res.data ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-4">
        <DashboardPageHeader title="Exception detail" description="Loading…" />
      </section>
    );
  }

  const ex = items.find((e) => e.id === params.exceptionId || e.trackingNumber === params.exceptionId);

  if (!ex) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-4">
        <DashboardPageHeader title="Exception not found" description="No database exception matches this identifier." />
        <Link href={"/admin/operations/exceptions" as never}>
          <Button variant="secondary">Back</Button>
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title={ex.trackingNumber}
        description="Operational exception record"
        actions={
          <Link href={"/admin/operations/exceptions" as never}>
            <Button variant="secondary">All exceptions</Button>
          </Link>
        }
      />
      <Card className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">{ex.type}</p>
        <Badge tone={ex.priority === "Critical" || ex.priority === "High" ? "danger" : "warning"}>
          {ex.priority}
        </Badge>
      </Card>
      <Card className="grid gap-3 text-sm sm:grid-cols-2">
        <Field label="Shipment" value={ex.trackingNumber} />
        <Field label="Region" value={ex.region} />
        <Field label="Priority" value={ex.priority} />
        <Field label="Raised" value={new Date(ex.raisedAt).toLocaleString()} />
        <Field label="Assignee" value={ex.assignee} />
        <Field label="SLA remaining (min)" value={String(ex.slaMinutes)} />
      </Card>
      <Card className="space-y-2 text-sm">
        <h2 className="font-semibold text-brand-navy">Notes</h2>
        <p className="text-slate-600">{ex.note || "No additional notes recorded."}</p>
      </Card>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-brand-navy">{value}</p>
    </div>
  );
}
