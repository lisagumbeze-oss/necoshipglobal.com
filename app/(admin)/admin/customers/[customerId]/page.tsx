"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type CustomerDetail = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  type: string;
  country: string;
  joinDate: string;
  status: string;
  totalShipments: number;
  totalRevenueUsd: number;
  creditLimitUsd?: number;
  shipments: Array<{
    trackingNumber: string;
    origin?: string | null;
    destination?: string | null;
    serviceType: string;
    status: string;
    amountCents?: number | null;
    createdAt: string;
  }>;
  tickets: Array<{
    number: string;
    subject: string;
    status: string;
    createdAt: string;
  }>;
};

export default function AdminCustomerDetailPage() {
  const params = useParams<{ customerId: string }>();
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<CustomerDetail>(`/api/admin/customers/${encodeURIComponent(params.customerId)}`).then((res) => {
      if (!active) return;
      if (res.ok) setCustomer(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [params.customerId]);

  if (loading) {
    return (
      <section className="mx-auto max-w-5xl space-y-5">
        <DashboardPageHeader title="Customer profile" description="Loading customer record…" />
      </section>
    );
  }

  if (!customer) {
    return (
      <section className="mx-auto max-w-3xl space-y-4">
        <DashboardPageHeader title="Customer not found" description="No database customer matches this ID." />
        <Link href={"/admin/customers" as never} className="text-sm font-semibold text-brand-navy hover:underline">
          Back to customers
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <DashboardPageHeader
        title={customer.name}
        description={`${customer.email} · Customer account`}
        actions={
          <Link href={"/admin/customers" as never} className="text-sm font-semibold text-brand-navy hover:underline">
            Back to directory
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-2 text-sm">
          <h2 className="font-semibold text-brand-navy">Profile</h2>
          <p>Email: {customer.email}</p>
          <p>Telephone: {customer.phone || "—"}</p>
          <p>Country: {customer.country}</p>
          <p>Joined: {customer.joinDate}</p>
          <p>Account type: {customer.type}</p>
          <p>
            Status:{" "}
            <Badge tone={customer.status === "Active" ? "success" : "danger"}>{customer.status}</Badge>
          </p>
        </Card>
        <Card className="space-y-2 text-sm">
          <h2 className="font-semibold text-brand-navy">Commercial summary</h2>
          <p>Total shipments: {customer.totalShipments}</p>
          <p>Total billed value: ${customer.totalRevenueUsd.toLocaleString()}</p>
          <p>
            Credit limit:{" "}
            {customer.creditLimitUsd != null ? `$${customer.creditLimitUsd.toLocaleString()}` : "Not assigned"}
          </p>
          <p>Support tickets: {customer.tickets.length}</p>
        </Card>
      </div>

      <Card className="space-y-3">
        <h2 className="font-semibold text-brand-navy">Shipments</h2>
        {customer.shipments.length === 0 ? (
          <p className="text-sm text-slate-500">No shipments recorded for this customer.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {customer.shipments.map((s) => (
              <li key={s.trackingNumber} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div>
                  <Link
                    href={`/admin/shipments/${s.trackingNumber}` as never}
                    className="font-mono font-semibold text-brand-navy hover:underline"
                  >
                    {s.trackingNumber}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {s.origin ?? "—"} → {s.destination ?? "—"} · {s.serviceType}
                  </p>
                </div>
                <Badge tone={s.status === "DELIVERED" ? "success" : s.status === "EXCEPTION" || s.status === "ON_HOLD" ? "danger" : "info"}>
                  {s.status}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="space-y-3">
        <h2 className="font-semibold text-brand-navy">Support tickets</h2>
        {customer.tickets.length === 0 ? (
          <p className="text-sm text-slate-500">No support tickets found.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {customer.tickets.map((t) => (
              <li key={t.number} className="flex flex-wrap justify-between gap-2 py-2">
                <span>
                  <strong className="font-mono">{t.number}</strong> · {t.subject}
                </span>
                <Badge tone="info">{t.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}
