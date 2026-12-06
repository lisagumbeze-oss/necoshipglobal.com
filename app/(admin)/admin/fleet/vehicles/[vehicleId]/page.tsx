import Link from "next/link";
import { Button, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";

export default function VehicleDetailPage() {
  return (
    <section className="mx-auto max-w-ns-xl space-y-4">
      <DashboardPageHeader
        title="Vehicle not found"
        description="No vehicle record matches this identifier."
        actions={
          <Link href={"/admin/fleet/vehicles" as never}>
            <Button variant="secondary">Back</Button>
          </Link>
        }
      />
      <Card className="p-6 text-sm text-slate-600">No fleet vehicle record found.</Card>
    </section>
  );
}
