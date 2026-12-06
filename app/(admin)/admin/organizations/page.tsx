"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge, Card, Input } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type OrgRow = {
  id: string;
  name: string;
  accountType: string;
  billingEmail: string;
  creditLimitUsd: number | null;
  memberCount: number;
  shipmentCount: number;
  totalRevenueUsd: number;
  createdAt: string;
};

export default function AdminOrganizationsPage() {
  const [orgs, setOrgs] = useState<OrgRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<OrgRow[]>("/api/admin/customers?resource=organizations").then((res) => {
      if (!active) return;
      if (res.ok && Array.isArray(res.data)) setOrgs(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return orgs;
    return orgs.filter((o) =>
      [o.id, o.name, o.billingEmail, o.accountType].some((v) => v.toLowerCase().includes(query))
    );
  }, [orgs, q]);

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <DashboardPageHeader
        title="Corporate organizations"
        description="Live organization accounts stored in the database."
      />

      <Card>
        <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="org-q">
          Search organizations
        </label>
        <Input
          id="org-q"
          className="mt-1"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Name, billing email, type…"
        />
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Account type</th>
              <th className="px-4 py-3">Billing email</th>
              <th className="px-4 py-3">Members</th>
              <th className="px-4 py-3">Shipments</th>
              <th className="px-4 py-3">Credit limit</th>
              <th className="px-4 py-3">Revenue</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  Loading organizations…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  No corporate organizations registered in the database.
                </td>
              </tr>
            ) : (
              rows.map((o) => (
                <tr key={o.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-semibold text-brand-navy">{o.name}</td>
                  <td className="px-4 py-3">
                    <Badge tone="info">{o.accountType}</Badge>
                  </td>
                  <td className="px-4 py-3">{o.billingEmail}</td>
                  <td className="px-4 py-3">{o.memberCount}</td>
                  <td className="px-4 py-3">{o.shipmentCount}</td>
                  <td className="px-4 py-3">
                    {o.creditLimitUsd != null ? `$${o.creditLimitUsd.toLocaleString()}` : "—"}
                  </td>
                  <td className="px-4 py-3">${o.totalRevenueUsd.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/organizations/${o.id}` as never}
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
    </section>
  );
}
