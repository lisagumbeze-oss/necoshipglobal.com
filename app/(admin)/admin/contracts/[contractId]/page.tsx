"use client";

import Link from "next/link";
import { Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";

export default function AdminContractDetailPage() {
  return (
    <section className="mx-auto max-w-3xl space-y-4">
      <DashboardPageHeader
        title="Contract not found"
        description="No database contract matches this identifier."
        actions={
          <Link href={"/admin/contracts" as never} className="text-sm font-semibold text-brand-navy hover:underline">
            Back to contracts
          </Link>
        }
      />
      <Card className="p-6 text-sm text-slate-600">
        No contract record exists for this ID.
      </Card>
    </section>
  );
}
