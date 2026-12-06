"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge, Card, Input } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type ClaimRow = {
  id: string;
  number: string;
  trackingNumber: string | null;
  customer: string;
  type: string;
  description: string;
  amountCents: number | null;
  status: string;
  createdAt: string;
};

export default function AdminClaimsPage() {
  const [claims, setClaims] = useState<ClaimRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<ClaimRow[]>("/api/claims").then((res) => {
      if (!active) return;
      if (res.ok) {
        setClaims(res.data ?? []);
        if (res.data?.[0]?.id) setSelected(res.data[0].id);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return claims;
    return claims.filter((c) =>
      [c.number, c.customer, c.trackingNumber ?? "", c.type, c.status].some((v) =>
        v.toLowerCase().includes(query)
      )
    );
  }, [claims, q]);

  const detail = rows.find((c) => c.id === selected) ?? rows[0];

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <DashboardPageHeader
        title="Claims administration"
        description="Live customer claims for shipment damage, loss, or delay."
      />

      <Card>
        <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="clm-q">
          Search claims
        </label>
        <Input
          id="clm-q"
          className="mt-1"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Reference, customer, shipment…"
        />
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="overflow-x-auto p-0">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Claim</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    Loading claims…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    No claims recorded in the database.
                  </td>
                </tr>
              ) : (
                rows.map((c) => (
                  <tr
                    key={c.id}
                    className={`cursor-pointer border-b border-slate-100 ${selected === c.id ? "bg-slate-50" : ""}`}
                    onClick={() => setSelected(c.id)}
                  >
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-navy">{c.number}</td>
                    <td className="px-4 py-3">{c.customer}</td>
                    <td className="px-4 py-3">{c.type}</td>
                    <td className="px-4 py-3">
                      <Badge tone={c.status === "APPROVED" ? "success" : c.status === "REJECTED" ? "danger" : "warning"}>
                        {c.status}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>

        {detail ? (
          <Card className="h-fit space-y-3 text-sm">
            <h2 className="font-semibold text-brand-navy">Claim review</h2>
            <p className="font-mono font-semibold">{detail.number}</p>
            <p>Shipment: {detail.trackingNumber ?? detail.id}</p>
            <p>Customer: {detail.customer}</p>
            <p>Submitted: {new Date(detail.createdAt).toLocaleString()}</p>
            {detail.amountCents != null ? (
              <p>Claim amount: ${(detail.amountCents / 100).toFixed(2)}</p>
            ) : null}
            <p>Description: {detail.description}</p>
          </Card>
        ) : null}
      </div>
    </section>
  );
}
