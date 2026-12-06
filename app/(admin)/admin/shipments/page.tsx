"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, MapPin, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { Badge, Button, Card, Input } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { demoAdminShipments } from "@/lib/demo/admin-fixtures";
import { apiFetch } from "@/lib/client-api";
import { useToast } from "@/components/feedback/toast-provider";
import {
  ShipmentStatusModal,
  type EditableAdminShipment
} from "@/components/admin/shipment-status-modal";
import { ShipmentEditModal } from "@/components/admin/shipment-edit-modal";

type AdminShipmentRow = EditableAdminShipment & {
  id: string;
  reference?: string;
  customer: string;
  service: string;
  status: string;
  updatedAt: string;
  live?: boolean;
};

export default function AdminShipmentsPage() {
  const { pushToast } = useToast();
  const [liveRows, setLiveRows] = useState<AdminShipmentRow[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [method, setMethod] = useState("All");
  const [selected, setSelected] = useState<string[]>([]);
  const [editing, setEditing] = useState<EditableAdminShipment | null>(null);
  const [updating, setUpdating] = useState<EditableAdminShipment | null>(null);

  const loadLive = useCallback(async () => {
    const res = await apiFetch<Array<Record<string, unknown>>>("/api/admin/shipments");
    if (res.ok && Array.isArray(res.data)) {
      setLiveRows(
        res.data.map((r) => ({
          id: String(r.trackingNumber ?? r.id ?? ""),
          trackingNumber: String(r.trackingNumber ?? r.id ?? ""),
          customer: String(r.customer ?? r.recipient ?? "—"),
          senderName: String(r.senderName ?? ""),
          senderPhone: String(r.senderPhone ?? ""),
          senderEmail: String(r.senderEmail ?? ""),
          senderAddress: String(r.senderAddress ?? ""),
          recipient: String(r.recipient ?? ""),
          recipientName: String(r.recipient ?? ""),
          recipientPhone: String(r.recipientPhone ?? ""),
          recipientEmail: String(r.recipientEmail ?? ""),
          deliveryInstructions: String(r.deliveryInstructions ?? ""),
          origin: String(r.origin ?? "—"),
          destination: String(r.destination ?? "—"),
          service: String(r.service ?? "Express Air"),
          serviceType: String(r.serviceType ?? "EXPRESS_AIR"),
          carrier: String(r.carrier ?? "NecoShip"),
          status: String(r.status ?? "Booked"),
          statusCode: String(r.statusCode ?? "BOOKED"),
          progress: typeof r.progress === "number" ? r.progress : 0,
          eta: String(r.eta ?? ""),
          currentLocation: String(r.currentLocation ?? ""),
          weightKg: typeof r.weightKg === "number" ? r.weightKg : null,
          lengthCm: typeof r.lengthCm === "number" ? r.lengthCm : null,
          widthCm: typeof r.widthCm === "number" ? r.widthCm : null,
          heightCm: typeof r.heightCm === "number" ? r.heightCm : null,
          amountCents: typeof r.amountCents === "number" ? r.amountCents : null,
          currency: String(r.currency ?? "USD"),
          itemName: String(r.itemName ?? ""),
          commodity: String(r.commodity ?? ""),
          updatedAt: String(r.updatedAt ?? ""),
          live: true
        }))
      );
    }
  }, []);

  useEffect(() => {
    void loadLive();
  }, [loadLive]);

  const combinedRows = useMemo<AdminShipmentRow[]>(() => {
    const demoMapped: AdminShipmentRow[] = demoAdminShipments.map((s) => ({
      id: s.id,
      reference: s.reference,
      trackingNumber: s.trackingNumber,
      customer: s.customer,
      origin: s.origin,
      destination: s.destination,
      service: s.method,
      status: s.status,
      updatedAt: s.bookedAt,
      live: false
    }));
    const liveIds = new Set(liveRows.map((r) => r.trackingNumber));
    return [...liveRows, ...demoMapped.filter((d) => !liveIds.has(d.trackingNumber))];
  }, [liveRows]);

  const filtered = useMemo(() => {
    return combinedRows.filter((s) => {
      if (status !== "All" && s.status !== status) return false;
      if (method !== "All" && s.service !== method) return false;
      const query = q.trim().toLowerCase();
      if (!query) return true;
      return [s.trackingNumber, s.reference ?? "", s.customer, s.origin, s.destination].some((v) =>
        v.toLowerCase().includes(query)
      );
    });
  }, [combinedRows, q, status, method]);

  const methods = Array.from(new Set(combinedRows.map((s) => s.service)));
  const statuses = Array.from(new Set(combinedRows.map((s) => s.status)));

  const toggleSelect = (trackingNumber: string) => {
    setSelected((prev) =>
      prev.includes(trackingNumber)
        ? prev.filter((id) => id !== trackingNumber)
        : [...prev, trackingNumber]
    );
  };

  const bulkDelete = async () => {
    const liveSelected = selected.filter((tn) =>
      liveRows.some((r) => r.trackingNumber === tn)
    );
    if (liveSelected.length === 0) {
      pushToast({
        title: "No live shipments selected",
        message: "Only live shipments can be deleted; demo fixtures are read-only.",
        tone: "warning"
      });
      return;
    }
    if (!window.confirm(`Delete ${liveSelected.length} selected live shipment(s)?`)) return;
    for (const tn of liveSelected) {
      await apiFetch(`/api/admin/shipments/${encodeURIComponent(tn)}`, { method: "DELETE" });
    }
    setSelected([]);
    pushToast({ title: "Selected shipments deleted", tone: "success" });
    void loadLive();
  };

  const exportCsv = () => {
    const headers = ["Tracking", "Customer", "Origin", "Destination", "Service", "Status", "Updated"];
    const rows = filtered.map((s) => [
      s.trackingNumber,
      s.customer,
      s.origin,
      s.destination,
      s.service,
      s.status,
      s.updatedAt
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "necoship-shipments.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <DashboardPageHeader
        title="Global shipment register"
        description="Manage live shipments, update transit milestones and locations, or inspect demonstration records."
        actions={
          <div className="flex flex-wrap gap-2">
            {selected.length > 0 ? (
              <Button type="button" variant="danger" onClick={bulkDelete}>
                <Trash2 size={15} /> Delete ({selected.length})
              </Button>
            ) : null}
            <Button type="button" variant="secondary" onClick={exportCsv}>
              <Download size={15} /> Export CSV
            </Button>
            <Link
              href={"/admin/shipments/create" as never}
              className="focus-ring inline-flex h-touch items-center gap-2 rounded-button bg-brand-navy px-4 text-sm font-semibold text-white hover:bg-brand-navy-800"
            >
              <PlusCircle size={15} /> New shipment
            </Link>
          </div>
        }
      />

      <Card className="grid gap-3 md:grid-cols-4">
        <div className="md:col-span-2">
          <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="ship-q">
            Search
          </label>
          <Input
            id="ship-q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tracking, customer, origin, destination…"
          />
        </div>
        <div>
          <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="ship-status">
            Status
          </label>
          <select
            id="ship-status"
            className="mt-1 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option>All</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="ship-method">
            Service
          </label>
          <select
            id="ship-method"
            className="mt-1 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
          >
            <option>All</option>
            {methods.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-3">
                <input
                  type="checkbox"
                  aria-label="Select all visible shipments"
                  checked={filtered.length > 0 && selected.length === filtered.length}
                  onChange={() =>
                    setSelected(
                      selected.length === filtered.length
                        ? []
                        : filtered.map((r) => r.trackingNumber)
                    )
                  }
                />
              </th>
              <th className="px-4 py-3">Tracking</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Lane</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.trackingNumber} className="border-b border-slate-100 last:border-0">
                <td className="px-3 py-3">
                  <input
                    type="checkbox"
                    aria-label={`Select ${s.trackingNumber}`}
                    checked={selected.includes(s.trackingNumber)}
                    onChange={() => toggleSelect(s.trackingNumber)}
                  />
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/shipments/${s.trackingNumber}` as never}
                    className="font-mono font-semibold text-brand-navy hover:underline"
                  >
                    {s.trackingNumber}
                  </Link>
                  {s.live ? (
                    <span className="ml-2 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                      Live
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-3">{s.customer}</td>
                <td className="px-4 py-3">
                  {s.origin} → {s.destination}
                </td>
                <td className="px-4 py-3">{s.service}</td>
                <td className="px-4 py-3">
                  <Badge
                    tone={
                      /EXCEPTION|HOLD/i.test(s.status)
                        ? "danger"
                        : /DELIVERED/i.test(s.status)
                          ? "success"
                          : "default"
                    }
                  >
                    {s.status}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    {s.live ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setUpdating(s)}
                          title="Update status & location"
                          className="focus-ring rounded-input border border-ns-border p-1.5 text-brand-navy hover:bg-slate-100"
                        >
                          <MapPin size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(s)}
                          title="Edit shipment details"
                          className="focus-ring rounded-input border border-ns-border p-1.5 text-brand-navy hover:bg-slate-100"
                        >
                          <Pencil size={14} />
                        </button>
                      </>
                    ) : null}
                    <Link
                      href={`/admin/shipments/${s.trackingNumber}` as never}
                      className="text-xs font-semibold text-brand-navy hover:underline"
                    >
                      Details
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <ShipmentStatusModal
        shipment={updating}
        onClose={() => setUpdating(null)}
        onSaved={loadLive}
      />
      <ShipmentEditModal
        shipment={editing}
        onClose={() => setEditing(null)}
        onSaved={loadLive}
      />
    </section>
  );
}
