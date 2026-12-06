"use client";

import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type CarrierInvoiceRow = {
  id: string;
  carrier: string;
  invoiceNumber: string;
  amountUsd: number;
  matched: boolean;
  varianceUsd: number;
};

type PaymentRow = {
  id: string;
  customer: string;
  amountUsd: number;
  status: string;
  createdAt: string;
};

export default function AdminReconciliationPage() {
  const [carrierInvoices, setCarrierInvoices] = useState<CarrierInvoiceRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ carrierInvoices: CarrierInvoiceRow[]; payments: PaymentRow[] }>("/api/admin/finance").then((res) => {
      if (!active) return;
      if (res.ok) {
        setCarrierInvoices(res.data.carrierInvoices ?? []);
        setPayments(res.data.payments ?? []);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const discrepancies = carrierInvoices.filter((c) => !c.matched || c.varianceUsd !== 0);

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <DashboardPageHeader
        title="Payment reconciliation"
        description="Carrier invoice variances and live payment ledger activity."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="font-semibold text-brand-navy">Carrier invoice discrepancies</h2>
          {loading ? (
            <p className="text-sm text-slate-500">Loading…</p>
          ) : discrepancies.length === 0 ? (
            <p className="text-sm text-slate-500">No open carrier invoice discrepancies.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {discrepancies.map((d) => (
                <li key={d.id} className="rounded-md border border-slate-100 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono font-semibold text-brand-navy">
                      {d.carrier} · {d.invoiceNumber}
                    </p>
                    <Badge tone="warning">Variance ${d.varianceUsd.toLocaleString()}</Badge>
                  </div>
                  <p className="mt-1 text-slate-600">Total billed: ${d.amountUsd.toLocaleString()}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="space-y-3">
          <h2 className="font-semibold text-brand-navy">Recent payment ledger</h2>
          {loading ? (
            <p className="text-sm text-slate-500">Loading…</p>
          ) : payments.length === 0 ? (
            <p className="text-sm text-slate-500">No payments recorded in the database.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {payments.map((p) => (
                <li key={p.id} className="py-2">
                  <p className="font-medium text-brand-navy">
                    {p.customer} · ${p.amountUsd.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-500">
                    {p.status} · {new Date(p.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </section>
  );
}
