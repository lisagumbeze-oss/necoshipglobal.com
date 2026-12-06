"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { OpsStatusBadge } from "@/components/operations/ops-status-badge";
import { apiFetch } from "@/lib/client-api";
import type { TrackingShipmentDto } from "@/lib/maps/serialize-tracking";

function statusTone(status: string): "info" | "success" | "warning" | "danger" {
  const s = status.toUpperCase();
  if (s === "DELIVERED") return "success";
  if (s === "EXCEPTION" || s === "ON_HOLD" || s === "CUSTOMS_HOLD") return "danger";
  if (s === "CANCELLED" || s === "RETURNED") return "warning";
  return "info";
}

export default function OperationsShipmentDetailPage() {
  const params = useParams<{ shipmentId: string }>();
  const [shipment, setShipment] = useState<TrackingShipmentDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<TrackingShipmentDto>(`/api/admin/shipments/${encodeURIComponent(params.shipmentId)}`).then((res) => {
      if (!active) return;
      if (res.ok) setShipment(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [params.shipmentId]);

  if (loading) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-4">
        <DashboardPageHeader title="Operational shipment" description="Loading shipment record…" />
      </section>
    );
  }

  if (!shipment) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-4">
        <DashboardPageHeader title="Shipment not found" description="No database shipment matches this tracking number." />
        <Link href={"/admin/operations/shipments" as never}>
          <Button variant="secondary">Back</Button>
        </Link>
      </section>
    );
  }

  const events = shipment.events ?? [];

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title={shipment.trackingNumber}
        description="Operational shipment detail"
        actions={
          <div className="flex gap-2">
            <Link href={`/admin/shipments/${shipment.trackingNumber}` as never}>
              <Button variant="secondary">Edit in Admin</Button>
            </Link>
            <Link href={"/admin/operations/shipments" as never}>
              <Button variant="secondary">All shipments</Button>
            </Link>
          </div>
        }
      />
      <Card className="grid gap-3 text-sm sm:grid-cols-2">
        <Field label="Status" value={<OpsStatusBadge label={shipment.status.replace(/_/g, " ")} tone={statusTone(shipment.status)} />} />
        <Field label="Service" value={shipment.serviceType ?? "—"} />
        <Field label="Origin" value={shipment.origin ?? "—"} />
        <Field label="Destination" value={shipment.destination ?? "—"} />
        <Field label="Sender" value={shipment.senderName || "—"} />
        <Field label="Recipient" value={shipment.recipientName || "—"} />
        <Field label="Current location" value={shipment.currentLocation || "—"} />
        <Field label="Weight" value={shipment.weightKg != null ? `${shipment.weightKg} kg` : "—"} />
      </Card>
      <Card className="space-y-2">
        <h2 className="font-semibold text-brand-navy">Custody & event timeline</h2>
        {events.length === 0 ? (
          <p className="text-sm text-slate-500">No tracking events recorded for this shipment yet.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {events.map((e, idx) => (
              <li key={`${e.occurredAt}-${idx}`} className="rounded-xl border border-slate-200 px-3 py-2">
                <p className="font-medium text-brand-navy">{e.status ?? "EVENT"}</p>
                <p className="text-xs text-slate-500">
                  {new Date(e.occurredAt).toLocaleString()} · {e.location || "Network hub"}
                </p>
                <p className="text-slate-600">{e.description}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <div className="mt-1 text-brand-navy">{value}</div>
    </div>
  );
}
