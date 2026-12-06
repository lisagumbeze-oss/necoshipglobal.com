"use client";

import { Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";

export default function AdminContractsPage() {
  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <DashboardPageHeader
        title="Contract management"
        description="Corporate agreement directory."
      />
      <Card className="p-8 text-center text-sm text-slate-500">
        No corporate contracts stored in the database.
      </Card>
    </section>
  );
}
