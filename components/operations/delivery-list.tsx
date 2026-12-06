"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/design-system/ui";
import { OpsStatusBadge } from "@/components/operations/ops-status-badge";
import { apiFetch } from "@/lib/client-api";
import { DELIVERY_STATUS_CONFIG, type DeliveryStatus } from "@/lib/demo/operations-status";

type ApiShipment = {
  trackingNumber: string;
  origin: string;
  destination: string;
  recipient: string;
  status: string;
  statusCode: string;
  carrier: string;
  updatedAt: string;
};

function matchesStatus(statusCode: string, target: DeliveryStatus): boolean {
  switch (target) {
    case "PENDING":
      return statusCode === "BOOKED" || statusCode === "LABEL_CREATED";
    case "ASSIGNED":
      return statusCode === "PICKED_UP" || statusCode === "IN_TRANSIT";
    case "OUT_FOR_DELIVERY":
      return statusCode === "OUT_FOR_DELIVERY";
    case "DELIVERED":
      return statusCode === "DELIVERED";
    case "FAILED_ATTEMPT":
    case "EXCEPTION":
      return statusCode === "EXCEPTION" || statusCode === "ON_HOLD" || statusCode === "CUSTOMS_HOLD";
    case "RESCHEDULED":
      return statusCode === "RETURNED";
    default:
      return false;
  }
}

export function DeliveryList({
  statuses,
  title,
  description
}: {
  statuses: DeliveryStatus[];
  title: string;
  description: string;
}) {
  const [shipments, setShipments] = useState<ApiShipment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<ApiShipment[]>("/api/admin/shipments").then((res) => {
      if (!active) return;
      if (res.ok) setShipments(res.data ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const rows = shipments.filter((s) => statuses.some((st) => matchesStatus(s.statusCode, st)));

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <header>
        <h1 className="font-display text-2xl font-bold text-brand-navy md:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
      </header>
      {loading ? (
        <Card className="p-6 text-sm text-slate-500">Loading deliveries…</Card>
      ) : rows.length === 0 ? (
        <Card className="p-6 text-sm text-slate-600">No deliveries in this status.</Card>
      ) : (
        <div className="grid gap-3">
          {rows.map((s) => {
            const matchedStatus = statuses.find((st) => matchesStatus(s.statusCode, st)) ?? "ASSIGNED";
            const cfg = DELIVERY_STATUS_CONFIG[matchedStatus];
            return (
              <Card key={s.trackingNumber} className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <Link
                    href={`/admin/deliveries/${s.trackingNumber}` as never}
                    className="font-mono font-semibold text-brand-navy hover:underline"
                  >
                    {s.trackingNumber}
                  </Link>
                  <p className="text-slate-600">
                    {s.recipient} · {s.origin} → {s.destination}
                  </p>
                  <p className="text-xs text-slate-500">
                    {s.carrier} · Updated {new Date(s.updatedAt).toLocaleString()}
                  </p>
                </div>
                <OpsStatusBadge label={cfg?.label ?? s.status} tone={cfg?.tone ?? "info"} />
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
