"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge, Button, Card, Input } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type CustomerRow = {
  id: string;
  name: string;
  type: "Individual" | "Business" | "Enterprise";
  country: string;
  joinDate: string;
  status: "Active" | "Suspended";
  totalShipments: number;
  totalRevenueUsd: number;
  creditLimitUsd?: number;
  email?: string;
};

const PAGE_SIZE = 10;

export default function AdminCustomersPage() {
  const [rowsData, setRowsData] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | "Individual" | "Business" | "Enterprise">("All");
  const [status, setStatus] = useState<"All" | "Active" | "Suspended">("All");
  const [page, setPage] = useState(0);

  useEffect(() => {
    let active = true;
    apiFetch<CustomerRow[]>("/api/admin/customers").then((res) => {
      if (!active) return;
      if (res.ok) setRowsData(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rowsData.filter((c) => {
      if (status !== "All" && c.status !== status) return false;
      if (typeFilter !== "All" && c.type !== typeFilter) return false;
      if (!query) return true;
      return [c.id, c.name, c.email ?? "", c.country, c.type].some((v) =>
        v.toLowerCase().includes(query)
      );
    });
  }, [rowsData, q, status, typeFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rows = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <DashboardPageHeader
        title="Customer directory"
        description="Registered customer accounts stored in the database."
      />

      <Card className="grid gap-3 md:grid-cols-4">
        <div className="md:col-span-2">
          <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="cust-q">
            Search
          </label>
          <Input
            id="cust-q"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder="Name, email, country…"
          />
        </div>
        <div>
          <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="cust-type">
            Account type
          </label>
          <select
            id="cust-type"
            className="mt-1 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as typeof typeFilter);
              setPage(0);
            }}
          >
            <option>All</option>
            <option>Individual</option>
            <option>Business</option>
            <option>Enterprise</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="cust-status">
            Account status
          </label>
          <select
            id="cust-status"
            className="mt-1 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as typeof status);
              setPage(0);
            }}
          >
            <option>All</option>
            <option>Active</option>
            <option>Suspended</option>
          </select>
        </div>
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Shipments</th>
              <th className="px-4 py-3">Revenue</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  Loading customers…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  No customers found.
                </td>
              </tr>
            ) : (
              rows.map((c) => (
                <tr key={c.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-brand-navy">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.email ?? c.id}</p>
                  </td>
                  <td className="px-4 py-3">{c.type}</td>
                  <td className="px-4 py-3">{c.country}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{c.joinDate}</td>
                  <td className="px-4 py-3">
                    <Badge tone={c.status === "Active" ? "success" : "danger"}>{c.status}</Badge>
                  </td>
                  <td className="px-4 py-3">{c.totalShipments}</td>
                  <td className="px-4 py-3">${c.totalRevenueUsd.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/customers/${c.id}` as never}
                      className="text-sm font-semibold text-brand-navy hover:underline"
                    >
                      Details
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Showing {rows.length} of {filtered.length} · page {page + 1}/{pageCount}
        </p>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={page + 1 >= pageCount}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </section>
  );
}
