"use client";

import Link from "next/link";
import { Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";

export default function AdminRateApprovalsPage() {
  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <DashboardPageHeader
        title="Rate approval workspace"
        description="Pending rate card approval requests."
        actions={
          <Link href={"/admin/shipping-rates" as never} className="text-sm font-semibold text-brand-navy hover:underline">
            View shipping rates
          </Link>
        }
      />

      <Card className="p-8 text-center text-sm text-slate-500">
        No pending commercial rate approval requests in the database.
      </Card>
    </section>
  );
}
