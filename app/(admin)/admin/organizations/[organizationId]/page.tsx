"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type OrgDetail = {
  id: string;
  name: string;
  accountType: string;
  billingEmail?: string | null;
  creditLimitCents?: number | null;
  members: Array<{
    id: string;
    role: string;
    user: { id: string; name: string | null; email: string };
  }>;
  shipments: Array<{
    trackingNumber: string;
    origin?: string | null;
    destination?: string | null;
    status: string;
    serviceType: string;
    amountCents?: number | null;
  }>;
};

export default function AdminOrganizationDetailPage() {
  const params = useParams<{ organizationId: string }>();
  const [org, setOrg] = useState<OrgDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<OrgDetail | null>(
      `/api/admin/customers?resource=organizations&id=${encodeURIComponent(params.organizationId)}`
    ).then((res) => {
      if (!active) return;
      if (res.ok && res.data) setOrg(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [params.organizationId]);

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl space-y-5">
        <DashboardPageHeader title="Organization" description="Loading organization profile…" />
      </section>
    );
  }

  if (!org) {
    return (
      <section className="mx-auto max-w-3xl space-y-4">
        <DashboardPageHeader title="Organization not found" />
        <Link href={"/admin/organizations" as never} className="text-sm font-semibold text-brand-navy hover:underline">
          Back to organizations
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <DashboardPageHeader
        title={org.name}
        description={`Tenant-scoped organization workspace · ${org.accountType}`}
        actions={
          <Link href={"/admin/organizations" as never} className="text-sm font-semibold text-brand-navy hover:underline">
            Back
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="space-y-1 p-4">
          <p className="text-[11px] font-semibold uppercase text-slate-500">Account type</p>
          <p className="font-semibold text-brand-navy">{org.accountType}</p>
        </Card>
        <Card className="space-y-1 p-4">
          <p className="text-[11px] font-semibold uppercase text-slate-500">Billing email</p>
          <p className="font-semibold text-brand-navy">{org.billingEmail || "—"}</p>
        </Card>
        <Card className="space-y-1 p-4">
          <p className="text-[11px] font-semibold uppercase text-slate-500">Credit limit</p>
          <p className="font-semibold text-brand-navy">
            {org.creditLimitCents != null ? `$${Math.round(org.creditLimitCents / 100).toLocaleString()}` : "Not set"}
          </p>
        </Card>
        <Card className="space-y-1 p-4">
          <p className="text-[11px] font-semibold uppercase text-slate-500">Members</p>
          <p className="font-semibold text-brand-navy">{org.members.length}</p>
        </Card>
      </div>

      <Card className="space-y-3">
        <h2 className="font-semibold text-brand-navy">Organization members</h2>
        {org.members.length === 0 ? (
          <p className="text-sm text-slate-500">No members attached to this organization.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {org.members.map((m) => (
              <li key={m.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span>
                  <strong className="text-brand-navy">{m.user.name || m.user.email}</strong> ({m.user.email})
                </span>
                <Badge tone="info">{m.role}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="overflow-x-auto p-0">
        <div className="border-b border-slate-200 px-4 py-3 font-semibold text-brand-navy">Shipments</div>
        {org.shipments.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No shipments recorded for this organization.</p>
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2">Tracking</th>
                <th className="px-4 py-2">Lane</th>
                <th className="px-4 py-2">Service</th>
                <th className="px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {org.shipments.map((s) => (
                <tr key={s.trackingNumber} className="border-t border-slate-100">
                  <td className="px-4 py-2 font-mono text-xs font-semibold text-brand-navy">
                    <Link href={`/admin/shipments/${s.trackingNumber}` as never} className="hover:underline">
                      {s.trackingNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-2">
                    {s.origin || "—"} → {s.destination || "—"}
                  </td>
                  <td className="px-4 py-2">{s.serviceType}</td>
                  <td className="px-4 py-2">
                    <Badge tone={s.status === "DELIVERED" ? "success" : "info"}>{s.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </section>
  );
}
