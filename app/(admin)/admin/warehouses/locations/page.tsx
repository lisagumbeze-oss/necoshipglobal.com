"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type LocationRow = {
  id: string;
  code: string;
  name: string;
  address?: string | null;
};

export default function WarehouseLocationsPage() {
  const [locations, setLocations] = useState<LocationRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ locations: LocationRow[] }>("/api/admin/warehouse").then((res) => {
      if (!active) return;
      if (res.ok) setLocations(res.data.locations ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Warehouse facilities"
        description="Registered warehouse facilities stored in the database."
      />
      {loading ? (
        <Card className="p-6 text-sm text-slate-500">Loading warehouse locations…</Card>
      ) : locations.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          No warehouse locations configured in the database.
        </Card>
      ) : (
        <div className="grid gap-3 lg:grid-cols-3">
          {locations.map((w) => (
            <Card key={w.id} className="space-y-2 text-sm">
              <p className="font-mono text-xs text-slate-500">{w.code}</p>
              <h2 className="font-semibold text-brand-navy">{w.name}</h2>
              <p className="text-slate-600">{w.address || "Address not set"}</p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
