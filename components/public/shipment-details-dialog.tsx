"use client";

import { type ReactNode, useState } from "react";
import { FileText, X } from "lucide-react";
import { Badge, Button } from "@/components/design-system/ui";
import type { TrackingShipmentDto } from "@/lib/maps/serialize-tracking";

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
}

function formatMoney(amountCents?: number | null, currency = "USD") {
  if (amountCents == null || !Number.isFinite(amountCents)) return "—";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD"
    }).format(amountCents / 100);
  } catch {
    return `${currency} ${(amountCents / 100).toFixed(2)}`;
  }
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-b border-ns-border py-2.5 last:border-0 sm:flex-row sm:items-start sm:justify-between dark:border-slate-700">
      <span className="text-xs font-mono uppercase text-slate-500 dark:text-slate-400">{label}</span>
      <span className="break-words text-sm text-brand-navy sm:text-right dark:text-slate-100">
        {value || "—"}
      </span>
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-1.5">
      <h3 className="pt-1 text-xs font-mono uppercase tracking-wider text-brand-navy dark:text-brand-yellow">
        {title}
      </h3>
      <div className="rounded-input border border-ns-border bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-800/60">
        {children}
      </div>
    </section>
  );
}

export function ShipmentDetailsDialog({ shipment }: { shipment: TrackingShipmentDto }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        className="w-full justify-center"
        onClick={() => setOpen(true)}
      >
        <FileText size={16} aria-hidden />
        View complete shipment details
      </Button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ns-shipment-details-title"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full overflow-y-auto rounded-t-panel border border-ns-border bg-white p-5 shadow-overlay sm:max-w-2xl sm:rounded-panel sm:p-6 dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2
                  id="ns-shipment-details-title"
                  className="font-display text-xl font-bold text-brand-navy dark:text-white"
                >
                  Shipment details
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Full record for <span className="font-mono">{shipment.trackingNumber}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="focus-ring rounded-input p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close shipment details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <DetailSection title="Overview">
                <DetailRow
                  label="Tracking"
                  value={<span className="font-mono font-semibold">{shipment.trackingNumber}</span>}
                />
                <DetailRow
                  label="Status"
                  value={<Badge>{shipment.status.replaceAll("_", " ")}</Badge>}
                />
                <DetailRow label="Carrier" value={shipment.carrier ?? "NecoShip"} />
                <DetailRow
                  label="Service"
                  value={shipment.serviceType ? shipment.serviceType.replaceAll("_", " ") : "—"}
                />
                {typeof shipment.progress === "number" ? (
                  <DetailRow label="Progress" value={`${shipment.progress}%`} />
                ) : null}
                <DetailRow label="Estimated delivery" value={formatDateTime(shipment.eta)} />
                <DetailRow
                  label="Charge"
                  value={formatMoney(shipment.amountCents, shipment.currency ?? undefined)}
                />
              </DetailSection>

              <DetailSection title="Route & Schedule">
                <DetailRow label="Origin" value={shipment.origin} />
                <DetailRow label="Destination" value={shipment.destination} />
                <DetailRow label="Current location" value={shipment.currentLocation} />
                <DetailRow label="Booked" value={formatDateTime(shipment.createdAt)} />
                <DetailRow label="Picked up" value={formatDateTime(shipment.pickedUpAt)} />
                <DetailRow label="Delivered" value={formatDateTime(shipment.deliveredAt)} />
              </DetailSection>

              <DetailSection title="Sender (Origin)">
                <DetailRow label="Name" value={shipment.senderName} />
                <DetailRow label="Phone" value={shipment.senderPhone} />
                <DetailRow label="Email" value={shipment.senderEmail} />
                <DetailRow label="Address" value={shipment.senderAddress || shipment.origin} />
              </DetailSection>

              <DetailSection title="Recipient & Cargo">
                <DetailRow label="Recipient" value={shipment.recipientName} />
                <DetailRow label="Instructions" value={shipment.deliveryInstructions} />
                <DetailRow label="Item / commodity" value={shipment.itemName || shipment.commodity} />
                <DetailRow
                  label="Weight"
                  value={shipment.weightKg ? `${shipment.weightKg} kg` : "—"}
                />
                <DetailRow
                  label="Dimensions (L × W × H)"
                  value={
                    shipment.lengthCm || shipment.widthCm || shipment.heightCm
                      ? `${shipment.lengthCm ?? "—"} × ${shipment.widthCm ?? "—"} × ${shipment.heightCm ?? "—"} cm`
                      : "—"
                  }
                />
                <DetailRow label="Incoterms" value={shipment.incoterms} />
              </DetailSection>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
