"use client";

import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type PaymentRow = {
  id: string;
  customer: string;
  amountUsd: number;
  currency: string;
  method: string;
  status: string;
  createdAt: string;
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ payments: PaymentRow[] }>("/api/admin/finance").then((res) => {
      if (!active) return;
      if (res.ok) setPayments(res.data.payments ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <DashboardPageHeader
        title="Payment management"
        description="Live customer payment transactions recorded in the database."
      />

      <Card className="overflow-x-auto p-0">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Transaction ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Currency</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Loading payments…
                </td>
              </tr>
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No payment transactions found.
                </td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-navy">{p.id}</td>
                  <td className="px-4 py-3">{p.customer}</td>
                  <td className="px-4 py-3">{p.method}</td>
                  <td className="px-4 py-3">${p.amountUsd.toLocaleString()}</td>
                  <td className="px-4 py-3">{p.currency}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={
                        p.status.toUpperCase() === "COMPLETED"
                          ? "success"
                          : p.status.toUpperCase() === "FAILED"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {p.status}
                    </Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </section>
  );
}
