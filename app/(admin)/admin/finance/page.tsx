"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Badge,
  ButtonLink,
  Card,
  ChartContainer,
  EmptyState,
  KpiCard
} from "@/components/design-system";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";
import { hasPermission } from "@/lib/rbac";

type FinancePayload = {
  invoices: Array<{
    id: string;
    customer: string;
    userId: string;
    amount: number;
    currency: string;
    dueAt: string;
    status: string;
  }>;
  payments: Array<{
    id: string;
    customer: string;
    amountUsd: number;
    currency: string;
    method: string;
    status: string;
    createdAt: string;
  }>;
  carrierInvoices: Array<{
    id: string;
    carrier: string;
    invoiceNumber: string;
    amountUsd: number;
    matched: boolean;
    varianceUsd: number;
  }>;
  refunds: unknown[];
};

export default function AdminFinancePage() {
  const { data: session } = useSession();
  const role = session?.user?.staffRole ?? null;
  const canView = !role || hasPermission(role, "finance.view");
  const canManage = role ? hasPermission(role, "finance.manage") : false;

  const [data, setData] = useState<FinancePayload>({
    invoices: [],
    payments: [],
    carrierInvoices: [],
    refunds: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!canView) return;
    let active = true;
    apiFetch<FinancePayload>("/api/admin/finance").then((res) => {
      if (!active) return;
      if (res.ok) setData(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [canView]);

  if (!canView) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-6">
        <DashboardPageHeader title="Finance administration" description="finance.view permission required." />
        <EmptyState
          title="Access restricted"
          description="Your session role does not include finance.view."
        />
      </section>
    );
  }

  const overdue = data.invoices.filter((i) => i.status.toUpperCase() === "OVERDUE");
  const due = data.invoices.filter((i) => i.status.toUpperCase() === "DUE");
  const paid = data.invoices.filter((i) => i.status.toUpperCase() === "PAID");
  const pendingPayments = data.payments.filter((p) => p.status.toUpperCase() === "PENDING");
  const completedPayments = data.payments.filter(
    (p) => p.status.toUpperCase() === "COMPLETED" || p.status.toUpperCase() === "PAID"
  );
  const totalInvoiced = data.invoices.reduce((sum, i) => sum + i.amount, 0);
  const totalCollected = completedPayments.reduce((sum, p) => sum + p.amountUsd, 0);
  const totalOutstanding = [...overdue, ...due].reduce((sum, i) => sum + i.amount, 0);
  const statusMax = Math.max(overdue.length, due.length, paid.length, 1);

  return (
    <section className="mx-auto max-w-ns-xl space-y-6">
      <DashboardPageHeader
        title="Finance dashboard"
        description={loading ? "Loading financial figures…" : "Live invoicing, payments and receivables overview."}
        actions={
          <>
            <ButtonLink href="/admin/invoices" variant="secondary">
              Accounts receivable
            </ButtonLink>
            <ButtonLink href="/admin/reports">Reports</ButtonLink>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total invoiced" value={`$${totalInvoiced.toLocaleString()}`} tone="info" />
        <KpiCard label="Collected" value={`$${totalCollected.toLocaleString()}`} tone="success" />
        <KpiCard label="Outstanding" value={`$${totalOutstanding.toLocaleString()}`} tone="warning" />
        <KpiCard label="Overdue invoices" value={overdue.length} tone="danger" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Pending payments" value={pendingPayments.length} tone="warning" />
        <KpiCard label="Completed payments" value={completedPayments.length} tone="success" />
        <KpiCard label="Refund requests" value={data.refunds.length} tone="default" />
        <KpiCard label="Carrier invoices" value={data.carrierInvoices.length} tone="info" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <ChartContainer
          title="Receivables status mix"
          description="Live invoice breakdown by payment status."
        >
          <div className="space-y-3" role="img" aria-label="Invoice status mix">
            {[
              { label: "Overdue", value: overdue.length, tone: "bg-brand-danger" },
              { label: "Due", value: due.length, tone: "bg-brand-warning" },
              { label: "Paid", value: paid.length, tone: "bg-brand-success" }
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-brand-navy">{row.label}</span>
                  <span className="ns-meta">{row.value}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${row.tone}`}
                    style={{ width: `${row.value ? Math.max(8, (row.value / statusMax) * 100) : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartContainer>

        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="ns-card-title">Recent payments</h2>
            <Link href={"/admin/payments" as never} className="text-sm font-semibold text-brand-navy hover:underline">
              Payment register
            </Link>
          </div>
          {data.payments.length === 0 ? (
            <p className="text-sm text-slate-500">No payments recorded yet.</p>
          ) : (
            <ul className="divide-y divide-ns-border text-sm">
              {data.payments.slice(0, 5).map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <p className="font-mono text-xs font-semibold text-brand-navy">{p.id}</p>
                    <p className="ns-meta">
                      {p.customer} · {p.currency} {p.amountUsd.toLocaleString()}
                    </p>
                  </div>
                  <Badge tone={p.status.toUpperCase() === "COMPLETED" ? "success" : "warning"}>{p.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="ns-card-title">Recent invoices</h2>
          <Link href={"/admin/invoices" as never} className="text-sm font-semibold text-brand-navy hover:underline">
            Full AR list
          </Link>
        </div>
        {data.invoices.length === 0 ? (
          <p className="text-sm text-slate-500">No invoices recorded in the database.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-ns-border bg-brand-surface-muted text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Reference</th>
                  <th className="px-3 py-2">Customer</th>
                  <th className="px-3 py-2">Due</th>
                  <th className="px-3 py-2">Amount</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.invoices.slice(0, 10).map((i) => (
                  <tr key={i.id} className="border-b border-ns-border last:border-0">
                    <td className="px-3 py-2.5 font-mono text-xs font-semibold">{i.id}</td>
                    <td className="px-3 py-2.5">{i.customer}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{i.dueAt}</td>
                    <td className="px-3 py-2.5">
                      {i.currency} {i.amount.toLocaleString()}
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge
                        tone={
                          i.status === "Paid" ? "success" : i.status === "Overdue" ? "danger" : "warning"
                        }
                      >
                        {i.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { href: "/admin/invoices", label: "Accounts receivable", note: "Invoice aging & filters" },
          { href: "/admin/payments", label: "Payments", note: "Customer payment ledger" },
          { href: "/admin/credit-accounts", label: "Credit accounts", note: "Customer credit limits" },
          { href: "/admin/refunds", label: "Refunds", note: "Refund approvals & payouts" },
          { href: "/admin/reconciliation", label: "Reconciliation", note: canManage ? "Carrier invoice matching" : "Requires finance.manage" }
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href as never}
            className="rounded-card border border-ns-border bg-white px-4 py-3 shadow-sm transition hover:border-brand-yellow"
          >
            <p className="text-sm font-semibold text-brand-navy">{link.label}</p>
            <p className="ns-meta mt-1">{link.note}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
