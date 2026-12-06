"use client";

import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type RefundRow = {
  id: string;
  paymentIntentId: string;
  amountCents: number;
  status: string;
  createdAt: string;
};

export default function AdminRefundsPage() {
  const [refunds, setRefunds] = useState<RefundRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<RefundRow[]>("/api/admin/refunds").then((res) => {
      if (!active) return;
      if (res.ok && Array.isArray(res.data)) setRefunds(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <DashboardPageHeader
        title="Refund requests"
        description="Customer refund records and payment reversal queue."
      />

      {loading ? (
        <Card className="p-6 text-center text-sm text-slate-500">Loading refunds…</Card>
      ) : refunds.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          No refund requests recorded in the database.
        </Card>
      ) : (
        <div className="space-y-4">
          {refunds.map((r) => (
            <Card key={r.id} className="space-y-2 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-mono font-semibold text-brand-navy">{r.id}</h2>
                <Badge tone="warning">{r.status}</Badge>
              </div>
              <p>Payment intent: {r.paymentIntentId}</p>
              <p>Amount: ${(r.amountCents / 100).toFixed(2)}</p>
              <p className="text-xs text-slate-500">{new Date(r.createdAt).toLocaleString()}</p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
