"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge, Button, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type DriverRow = {
  id: string;
  name: string;
  region: string;
  status: "On Duty" | "Off Duty";
  currentAssignments: number;
  rating: number;
};

export default function DriverDetailPage() {
  const params = useParams<{ driverId: string }>();
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<DriverRow[]>("/api/admin/drivers").then((res) => {
      if (!active) return;
      if (res.ok && Array.isArray(res.data)) setDrivers(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-4">
        <DashboardPageHeader title="Driver profile" description="Loading driver record…" />
      </section>
    );
  }

  const driver = drivers.find((d) => d.id === params.driverId);

  if (!driver) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-4">
        <DashboardPageHeader title="Driver not found" description="No driver profile matches this ID." />
        <Link href={"/admin/fleet/drivers" as never}>
          <Button variant="secondary">Back</Button>
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title={driver.name}
        description={`Region ${driver.region}`}
        actions={
          <Link href={"/admin/fleet/drivers" as never}>
            <Button variant="secondary">Directory</Button>
          </Link>
        }
      />
      <Card className="flex justify-between gap-2 text-sm">
        <span className="text-slate-600">Current assignments: {driver.currentAssignments}</span>
        <Badge tone={driver.status === "On Duty" ? "success" : "warning"}>{driver.status}</Badge>
      </Card>
      <Card className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">Region</p>
          <p className="mt-1 text-brand-navy">{driver.region}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">Rating</p>
          <p className="mt-1 text-brand-navy">{driver.rating > 0 ? driver.rating.toFixed(1) : "Not rated"}</p>
        </div>
      </Card>
    </section>
  );
}
