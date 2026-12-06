"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type OrgCreditRow = {
  id: string;
  name: string;
  accountType: string;
  billingEmail: string;
  creditLimitUsd: number | null;
  shipmentCount: number;
  totalRevenueUsd: number;
};

export default function AdminCreditAccountsPage() {
  const [orgs, setOrgs] = useState<OrgCreditRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<OrgCreditRow[]>("/api/admin/customers?resource=organizations").then((res) => {
      if (!active) return;
      if (res.ok && Array.isArray(res.data)) setOrgs(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const creditOrgs = orgs.filter((o) => o.creditLimitUsd != null);

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <DashboardPageHeader
        title="Corporate credit accounts"
        description="Credit limits and billed volume for database organizations."
      />

      {loading ? (
        <Card className="p-6 text-center text-sm text-slate-500">Loading credit accounts…</Card>
      ) : creditOrgs.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          No organizations currently have an assigned credit limit.
        </Card>
      ) : (
        <div className="space-y-4">
          {creditOrgs.map((c) => (
            <Card key={c.id} className="grid gap-3 text-sm md:grid-cols-2">
              <div className="space-y-2">
                <h2 className="font-semibold text-brand-navy">{c.name}</h2>
                <p>Account type: {c.accountType}</p>
                <p>Billing email: {c.billingEmail}</p>
              </div>
              <div className="space-y-2">
                <p>Credit limit: ${(c.creditLimitUsd ?? 0).toLocaleString()}</p>
                <p>Total shipments: {c.shipmentCount}</p>
                <p>Billed total: ${c.totalRevenueUsd.toLocaleString()}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
