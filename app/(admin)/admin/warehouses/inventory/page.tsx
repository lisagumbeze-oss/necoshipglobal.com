"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type InventoryRow = {
  id?: string;
  sku: string;
  name?: string;
  quantity: number;
  binCode?: string;
  locationCode?: string;
};

export default function WarehouseInventoryPage() {
  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ inventory: InventoryRow[] }>("/api/admin/warehouse").then((res) => {
      if (!active) return;
      if (res.ok) setInventory(res.data.inventory ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Warehouse inventory"
        description="Live bin and SKU inventory items recorded in the database."
      />
      <Card className="overflow-x-auto p-0">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Facility</th>
              <th className="px-4 py-3">Bin</th>
              <th className="px-4 py-3">Quantity</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Loading inventory…
                </td>
              </tr>
            ) : inventory.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No inventory items recorded in the database.
                </td>
              </tr>
            ) : (
              inventory.map((i, idx) => (
                <tr key={i.id ?? `${i.sku}-${idx}`} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-mono font-semibold text-brand-navy">{i.sku}</td>
                  <td className="px-4 py-3">{i.name || "—"}</td>
                  <td className="px-4 py-3">{i.locationCode || "—"}</td>
                  <td className="px-4 py-3">{i.binCode || "Unassigned"}</td>
                  <td className="px-4 py-3">{i.quantity}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </section>
  );
}
