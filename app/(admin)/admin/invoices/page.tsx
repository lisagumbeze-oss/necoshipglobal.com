"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Badge,
  Card,
  DataTable,
  EmptyState,
  FilterBar,
  Input,
  KpiCard,
  type DataTableColumn
} from "@/components/design-system";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";
import { hasPermission } from "@/lib/rbac";

type ApiInvoice = {
  id: string;
  customer: string;
  userId: string;
  amount: number;
  currency: string;
  dueAt: string;
  status: string;
};

type AgingBucket = "Current" | "1–30" | "31–60" | "61–90" | "90+" | "Paid / Void";

function daysBetween(dueIso: string): number {
  if (!dueIso || dueIso === "—") return 0;
  const due = new Date(`${dueIso}T12:00:00Z`);
  if (Number.isNaN(due.getTime())) return 0;
  return Math.floor((Date.now() - due.getTime()) / (1000 * 60 * 60 * 24));
}

function agingBucket(invoice: ApiInvoice): AgingBucket {
  if (invoice.status === "Paid" || invoice.status === "Void") return "Paid / Void";
  const days = daysBetween(invoice.dueAt);
  if (days <= 0) return "Current";
  if (days <= 30) return "1–30";
  if (days <= 60) return "31–60";
  if (days <= 90) return "61–90";
  return "90+";
}

function agingTone(bucket: AgingBucket): "success" | "warning" | "danger" | "info" | "default" {
  if (bucket === "Paid / Void") return "success";
  if (bucket === "Current") return "info";
  if (bucket === "1–30") return "warning";
  return "danger";
}

export default function AdminInvoicesPage() {
  const { data: session } = useSession();
  const role = session?.user?.staffRole ?? null;
  const canView = !role || hasPermission(role, "finance.view");

  const [invoices, setInvoices] = useState<ApiInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [aging, setAging] = useState("All");
  const [selected, setSelected] = useState("");

  useEffect(() => {
    if (!canView) return;
    let active = true;
    apiFetch<{ invoices: ApiInvoice[] }>("/api/admin/finance").then((res) => {
      if (!active) return;
      if (res.ok) {
        setInvoices(res.data.invoices ?? []);
        if (res.data.invoices?.[0]?.id) setSelected(res.data.invoices[0].id);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [canView]);

  const enriched = useMemo(
    () =>
      invoices.map((invoice) => ({
        ...invoice,
        aging: agingBucket(invoice),
        daysPastDue: Math.max(0, daysBetween(invoice.dueAt))
      })),
    [invoices]
  );

  const rows = useMemo(() => {
    return enriched.filter((i) => {
      if (status !== "All" && i.status.toLowerCase() !== status.toLowerCase()) return false;
      if (aging !== "All" && i.aging !== aging) return false;
      const query = q.trim().toLowerCase();
      if (!query) return true;
      return [i.id, i.customer, i.userId].some((v) => v.toLowerCase().includes(query));
    });
  }, [q, status, aging, enriched]);

  const detail = enriched.find((i) => i.id === selected) ?? rows[0];

  const agingCounts = useMemo(() => {
    const buckets: AgingBucket[] = ["Current", "1–30", "31–60", "61–90", "90+", "Paid / Void"];
    return buckets.map((b) => ({
      bucket: b,
      count: enriched.filter((i) => i.aging === b).length
    }));
  }, [enriched]);

  const outstandingRows = enriched.filter((i) => i.status === "Due" || i.status === "Overdue");

  const columns: DataTableColumn<(typeof enriched)[number]>[] = [
    {
      id: "reference",
      header: "Reference",
      cell: (i) => (
        <button
          type="button"
          className="font-mono text-xs font-semibold text-brand-navy hover:underline"
          onClick={() => setSelected(i.id)}
        >
          {i.id}
        </button>
      )
    },
    {
      id: "party",
      header: "Billing party",
      cell: (i) => i.customer
    },
    {
      id: "due",
      header: "Due date",
      cell: (i) => <span className="whitespace-nowrap">{i.dueAt}</span>
    },
    {
      id: "amount",
      header: "Amount",
      cell: (i) => `${i.currency} ${i.amount.toLocaleString()}`
    },
    {
      id: "aging",
      header: "Aging",
      cell: (i) => <Badge tone={agingTone(i.aging)}>{i.aging}</Badge>
    },
    {
      id: "status",
      header: "Payment status",
      cell: (i) => (
        <Badge tone={i.status === "Paid" ? "success" : i.status === "Overdue" ? "danger" : "warning"}>
          {i.status}
        </Badge>
      )
    }
  ];

  if (!canView) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-6">
        <DashboardPageHeader title="Accounts receivable" description="finance.view permission required." />
        <EmptyState title="Access restricted" description="Your session role does not include finance.view." />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-ns-xl space-y-6">
      <DashboardPageHeader
        title="Accounts receivable"
        description={loading ? "Loading invoices…" : "Live customer invoices and aging breakdown."}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="AR open" value={outstandingRows.length} hint="Due + Overdue rows" tone="warning" />
        <KpiCard
          label="Overdue"
          value={enriched.filter((i) => i.status === "Overdue").length}
          tone="danger"
        />
        <KpiCard
          label="Paid"
          value={enriched.filter((i) => i.status === "Paid").length}
          tone="success"
        />
        <KpiCard label="Total invoices" value={enriched.length} tone="info" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {agingCounts.map((row) => (
          <Card key={row.bucket} className="space-y-1 p-3">
            <p className="ns-meta uppercase">{row.bucket}</p>
            <p className="font-display text-xl font-bold text-brand-navy">{row.count}</p>
          </Card>
        ))}
      </div>

      <FilterBar>
        <div className="min-w-[12rem] flex-1">
          <label className="ns-meta uppercase" htmlFor="inv-q">
            Search
          </label>
          <Input
            id="inv-q"
            className="mt-1"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Invoice number, customer…"
          />
        </div>
        <div>
          <label className="ns-meta uppercase" htmlFor="inv-status">
            Payment status
          </label>
          <select
            id="inv-status"
            className="mt-1 h-11 rounded-input border border-ns-border bg-white px-3 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option>All</option>
            <option>Due</option>
            <option>Paid</option>
            <option>Overdue</option>
            <option>Void</option>
          </select>
        </div>
        <div>
          <label className="ns-meta uppercase" htmlFor="inv-aging">
            Aging
          </label>
          <select
            id="inv-aging"
            className="mt-1 h-11 rounded-input border border-ns-border bg-white px-3 text-sm"
            value={aging}
            onChange={(e) => setAging(e.target.value)}
          >
            <option>All</option>
            <option>Current</option>
            <option>1–30</option>
            <option>31–60</option>
            <option>61–90</option>
            <option>90+</option>
            <option>Paid / Void</option>
          </select>
        </div>
      </FilterBar>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(i) => i.id}
          empty={loading ? "Loading invoices…" : "No invoices found."}
        />

        {detail ? (
          <Card className="h-fit space-y-2 text-sm">
            <h2 className="ns-card-title">Invoice detail</h2>
            <p className="font-mono font-semibold text-brand-navy">{detail.id}</p>
            <p>Customer: {detail.customer}</p>
            <p>Due date: {detail.dueAt}</p>
            <p>Days past due: {detail.status === "Paid" || detail.status === "Void" ? "—" : detail.daysPastDue}</p>
            <p>
              Aging: <Badge tone={agingTone(detail.aging)}>{detail.aging}</Badge>
            </p>
            <p>
              Amount: {detail.currency} {detail.amount.toLocaleString()}
            </p>
            <p>
              Payment status: <Badge>{detail.status}</Badge>
            </p>
          </Card>
        ) : null}
      </div>
    </section>
  );
}
