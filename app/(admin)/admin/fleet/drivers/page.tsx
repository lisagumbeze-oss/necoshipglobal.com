"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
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

export default function FleetDriversPage() {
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

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Driver directory"
        description="Registered fleet driver profiles from the database."
      />
      <Card className="overflow-x-auto p-0">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Driver</th>
              <th className="px-4 py-3">Region</th>
              <th className="px-4 py-3">Assignments</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Loading drivers…
                </td>
              </tr>
            ) : drivers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No driver profiles registered in the database.
                </td>
              </tr>
            ) : (
              drivers.map((d) => (
                <tr key={d.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/fleet/drivers/${d.id}` as never}
                      className="font-semibold text-brand-navy hover:underline"
                    >
                      {d.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{d.region}</td>
                  <td className="px-4 py-3">{d.currentAssignments}</td>
                  <td className="px-4 py-3">{d.rating > 0 ? d.rating.toFixed(1) : "—"}</td>
                  <td className="px-4 py-3">
                    <Badge tone={d.status === "On Duty" ? "success" : "warning"}>{d.status}</Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </section>
  );
}
