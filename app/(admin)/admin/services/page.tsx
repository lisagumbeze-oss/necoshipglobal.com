"use client";

import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type RateCardRow = {
  id: string;
  name: string;
  originZone: string;
  destinationZone: string;
  weightBracketKg: string;
  serviceType: string;
  carrier: string;
  baseRateUsd: number;
  perKgUsd: number;
};

export default function AdminServicesPage() {
  const [rateCards, setRateCards] = useState<RateCardRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<RateCardRow[]>("/api/admin/rate-cards").then((res) => {
      if (!active) return;
      if (res.ok) setRateCards(res.data ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <DashboardPageHeader
        title="Service & product catalogue"
        description="Shipping services backed by active database rate cards."
      />

      {loading ? (
        <Card className="p-6 text-center text-sm text-slate-500">Loading services…</Card>
      ) : rateCards.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          No service tariffs configured in the database yet. Add rate cards via the Rate Cards manager to publish service lanes.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rateCards.map((s) => (
            <Card key={s.id} className="space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-brand-navy">{s.name}</h2>
                <Badge tone="success">{s.serviceType}</Badge>
              </div>
              <p className="text-slate-600">
                Lane: {s.originZone} → {s.destinationZone}
              </p>
              <p className="text-slate-600">
                Carrier: {s.carrier} · {s.weightBracketKg} kg
              </p>
              <p className="font-medium text-brand-navy">
                Base ${s.baseRateUsd.toFixed(2)} + ${s.perKgUsd.toFixed(2)}/kg
              </p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
