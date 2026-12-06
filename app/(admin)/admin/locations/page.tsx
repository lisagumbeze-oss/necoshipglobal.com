"use client";

import { useEffect, useState } from "react";
import { Badge, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type WarehouseLocationRow = {
  id: string;
  code: string;
  name: string;
  country?: string;
  city?: string;
};

export default function AdminLocationsPage() {
  const [locations, setLocations] = useState<WarehouseLocationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<{ locations: WarehouseLocationRow[] }>("/api/admin/warehouse").then((res) => {
      if (!active) return;
      if (res.ok) {
        const list = res.data.locations ?? [];
        setLocations(list);
        if (list[0]?.id) setSelected(list[0].id);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const location = locations.find((l) => l.id === selected) ?? locations[0];

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <DashboardPageHeader
        title="Locations & network"
        description="Active warehouses and hubs stored in the database."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card className="overflow-x-auto p-0">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">City / Country</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    Loading network locations…
                  </td>
                </tr>
              ) : locations.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    No warehouse or hub locations recorded in the database.
                  </td>
                </tr>
              ) : (
                locations.map((l) => (
                  <tr
                    key={l.id}
                    className={`cursor-pointer border-b border-slate-100 ${selected === l.id ? "bg-slate-50" : ""}`}
                    onClick={() => setSelected(l.id)}
                  >
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-navy">{l.code}</td>
                    <td className="px-4 py-3">{l.name}</td>
                    <td className="px-4 py-3">{[l.city, l.country].filter(Boolean).join(", ") || "—"}</td>
                    <td className="px-4 py-3">
                      <Badge tone="success">Active</Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>

        {location ? (
          <Card className="h-fit space-y-2 text-sm">
            <h2 className="font-semibold text-brand-navy">{location.name}</h2>
            <p>Facility code: {location.code}</p>
            <p>City: {location.city || "—"}</p>
            <p>Country: {location.country || "—"}</p>
          </Card>
        ) : null}
      </div>
    </section>
  );
}
