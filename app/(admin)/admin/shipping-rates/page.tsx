"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card } from "@/components/design-system/ui";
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
  effectiveFrom: string;
};

export default function AdminShippingRatesPage() {
  const [rates, setRates] = useState<RateCardRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<RateCardRow[]>("/api/admin/rate-cards").then((res) => {
      if (!active) return;
      if (res.ok) setRates(res.data ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <DashboardPageHeader
        title="Shipping rate cards"
        description="Active database rate cards across origin and destination zones."
        actions={
          <Link href={"/admin/rate-approvals" as never} className="text-sm font-semibold text-brand-navy hover:underline">
            Rate approvals
          </Link>
        }
      />

      <Card className="overflow-x-auto p-0">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Carrier</th>
              <th className="px-4 py-3">Lane</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Weight (kg)</th>
              <th className="px-4 py-3">Base rate</th>
              <th className="px-4 py-3">Per kg</th>
              <th className="px-4 py-3">Effective from</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  Loading rate cards…
                </td>
              </tr>
            ) : rates.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  No rate cards configured in the database.
                </td>
              </tr>
            ) : (
              rates.map((r) => (
                <tr key={r.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-semibold text-brand-navy">{r.name}</td>
                  <td className="px-4 py-3">{r.carrier}</td>
                  <td className="px-4 py-3">
                    {r.originZone} → {r.destinationZone}
                  </td>
                  <td className="px-4 py-3">{r.serviceType}</td>
                  <td className="px-4 py-3">{r.weightBracketKg}</td>
                  <td className="px-4 py-3">${r.baseRateUsd.toFixed(2)}</td>
                  <td className="px-4 py-3">${r.perKgUsd.toFixed(2)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{r.effectiveFrom}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </section>
  );
}
