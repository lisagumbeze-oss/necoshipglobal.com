"use client";

import { useEffect, useState } from "react";
import { MapPin, X } from "lucide-react";
import { Button, Input } from "@/components/design-system/ui";
import { apiFetch } from "@/lib/client-api";
import { useToast } from "@/components/feedback/toast-provider";

const STATUS_OPTIONS = [
  "BOOKED",
  "LABEL_CREATED",
  "PICKED_UP",
  "IN_TRANSIT",
  "CUSTOMS_HOLD",
  "ON_HOLD",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "EXCEPTION",
  "CANCELLED"
] as const;

export type EditableAdminShipment = {
  trackingNumber: string;
  origin: string;
  destination: string;
  statusCode?: string;
  status?: string;
  progress?: number | null;
  eta?: string | null;
  currentLocation?: string | null;
  senderName?: string | null;
  senderPhone?: string | null;
  senderEmail?: string | null;
  senderAddress?: string | null;
  recipient?: string | null;
  recipientName?: string | null;
  recipientPhone?: string | null;
  recipientEmail?: string | null;
  deliveryInstructions?: string | null;
  carrier?: string | null;
  serviceType?: string | null;
  weightKg?: number | null;
  lengthCm?: number | null;
  widthCm?: number | null;
  heightCm?: number | null;
  amountCents?: number | null;
  currency?: string | null;
  itemName?: string | null;
  commodity?: string | null;
};

export function ShipmentStatusModal({
  shipment,
  onClose,
  onSaved
}: {
  shipment: EditableAdminShipment | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { pushToast } = useToast();
  const [status, setStatus] = useState("IN_TRANSIT");
  const [progress, setProgress] = useState(50);
  const [eta, setEta] = useState("");
  const [currentLocation, setCurrentLocation] = useState("");
  const [eventMessage, setEventMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!shipment) return;
    setStatus(shipment.statusCode || shipment.status?.toUpperCase().replaceAll(" ", "_") || "IN_TRANSIT");
    setProgress(typeof shipment.progress === "number" ? shipment.progress : 25);
    setEta(shipment.eta ? shipment.eta.slice(0, 10) : "");
    setCurrentLocation(shipment.currentLocation || "");
    setEventMessage("");
  }, [shipment]);

  if (!shipment) return null;

  const handleSave = async () => {
    setSaving(true);
    const res = await apiFetch(`/api/admin/shipments/${encodeURIComponent(shipment.trackingNumber)}`, {
      method: "PATCH",
      body: JSON.stringify({
        status,
        progress,
        eta: eta.trim() || null,
        currentLocation: currentLocation.trim() || null,
        eventLocation: currentLocation.trim() || null,
        eventMessage:
          eventMessage.trim() || `Status updated to ${status.replaceAll("_", " ")}`
      })
    });
    setSaving(false);

    if (!res.ok) {
      pushToast({ title: "Status update failed", message: res.error, tone: "error" });
      return;
    }

    pushToast({
      title: "Shipment updated",
      message: `${shipment.trackingNumber} → ${status.replaceAll("_", " ")}`,
      tone: "success"
    });
    onSaved();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Update shipment status"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-panel border border-ns-border bg-white p-5 shadow-overlay sm:max-w-lg sm:rounded-panel sm:p-6 dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-brand-navy dark:text-white">
              <MapPin size={18} className="text-brand-navy dark:text-brand-yellow" />
              Update status & location
            </h2>
            <p className="mt-0.5 font-mono text-xs text-slate-500">{shipment.trackingNumber}</p>
            <p className="text-xs text-slate-500">
              {shipment.origin} → {shipment.destination}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="focus-ring rounded-input p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="focus-ring h-11 w-full rounded-input border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Progress ({progress}%)
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full accent-brand-navy"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Estimated delivery (ETA)
            </label>
            <Input type="date" value={eta} onChange={(e) => setEta(e.target.value)} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Current location (auto-geocoded on save)
            </label>
            <Input
              value={currentLocation}
              onChange={(e) => setCurrentLocation(e.target.value)}
              placeholder="e.g. Frankfurt Airport Hub, DE"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Timeline event message
            </label>
            <textarea
              value={eventMessage}
              onChange={(e) => setEventMessage(e.target.value)}
              placeholder="Optional checkpoint note or hold reason…"
              className="focus-ring min-h-[76px] w-full rounded-input border border-slate-300 p-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSave} disabled={saving}>
              {saving ? "Saving…" : "Save update"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
