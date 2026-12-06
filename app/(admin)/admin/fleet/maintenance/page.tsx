import Link from "next/link";
import { Button, Card } from "@/components/design-system";
import { DashboardPageHeader } from "@/components/dashboard/page-header";

export default function FleetMaintenancePage() {
  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Fleet maintenance"
        description="Vehicle maintenance and inspection work orders."
        actions={
          <Link href={"/admin/fleet/vehicles" as never}>
            <Button variant="secondary">Vehicle directory</Button>
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="border-l-4 border-l-brand-warning">
          <p className="ns-meta font-semibold uppercase tracking-wide">Open items</p>
          <p className="mt-1 font-display text-2xl font-bold text-brand-navy">0</p>
        </Card>
        <Card className="border-l-4 border-l-brand-success">
          <p className="ns-meta font-semibold uppercase tracking-wide">Completed</p>
          <p className="mt-1 font-display text-2xl font-bold text-brand-navy">0</p>
        </Card>
        <Card className="border-l-4 border-l-brand-yellow">
          <p className="ns-meta font-semibold uppercase tracking-wide">Vehicles tracked</p>
          <p className="mt-1 font-display text-2xl font-bold text-brand-navy">0</p>
        </Card>
      </div>

      <Card className="p-8 text-center text-sm text-slate-500">
        No vehicle maintenance work orders stored in the database.
      </Card>
    </section>
  );
}
