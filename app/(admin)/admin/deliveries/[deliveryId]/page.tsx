"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge, Button, Card, Timeline } from "@/components/design-system";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";
import type { TrackingShipmentDto } from "@/lib/maps/serialize-tracking";

export default function DeliveryDetailPage() {
  const params = useParams<{ deliveryId: string }>();
  const [shipment, setShipment] = useState<TrackingShipmentDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<TrackingShipmentDto>(`/api/admin/shipments/${encodeURIComponent(params.deliveryId)}`).then((res) => {
      if (!active) return;
      if (res.ok) setShipment(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [params.deliveryId]);

  if (loading) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-4">
        <DashboardPageHeader title="Delivery detail" description="Loading shipment record…" />
      </section>
    );
  }

  if (!shipment) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-4">
        <DashboardPageHeader title="Delivery not found" description="No shipment matches this identifier." />
        <Link href={"/admin/deliveries" as never}>
          <Button variant="secondary">Back</Button>
        </Link>
      </section>
    );
  }

  const timelineItems = (shipment.events ?? []).map((e, idx) => ({
    id: `ev-${idx}`,
    title: e.status ?? "Update",
    description: e.description,
    meta: `${new Date(e.occurredAt).toLocaleString()} · ${e.location || "Network"}`,
    badge: e.status ?? "Event"
  }));

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title={shipment.trackingNumber}
        description="Live delivery tracking and event timeline"
        actions={
          <Link href={"/admin/deliveries" as never}>
            <Button variant="secondary">Back to deliveries</Button>
          </Link>
        }
      />

      <Card className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">Status</p>
          <p className="mt-1">
            <Badge tone={shipment.status === "DELIVERED" ? "success" : "info"}>{shipment.status}</Badge>
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">Recipient</p>
          <p className="mt-1 font-medium text-brand-navy">{shipment.recipientName || "—"}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">Route</p>
          <p className="mt-1 font-medium text-brand-navy">
            {shipment.origin || "—"} → {shipment.destination || "—"}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">Instructions</p>
          <p className="mt-1 font-medium text-brand-navy">{shipment.deliveryInstructions || "None"}</p>
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="ns-card-title">Event timeline</h2>
        {timelineItems.length === 0 ? (
          <p className="text-sm text-slate-500">No tracking events recorded yet.</p>
        ) : (
          <Timeline items={timelineItems} />
        )}
      </Card>
    </section>
  );
}
