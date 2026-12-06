"use client";

import { useEffect, useState } from "react";
import { Trash2, X } from "lucide-react";
import { Button, Input } from "@/components/design-system/ui";
import { apiFetch } from "@/lib/client-api";
import { useToast } from "@/components/feedback/toast-provider";
import type { EditableAdminShipment } from "@/components/admin/shipment-status-modal";

const SERVICE_TYPES = ["EXPRESS_AIR", "ECONOMY_AIR", "OCEAN", "GROUND", "LAST_MILE"] as const;
const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY"] as const;

export function ShipmentEditModal({
  shipment,
  onClose,
  onSaved
}: {
  shipment: EditableAdminShipment | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { pushToast } = useToast();
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [senderAddress, setSenderAddress] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [carrier, setCarrier] = useState("");
  const [serviceType, setServiceType] = useState("EXPRESS_AIR");
  const [itemName, setItemName] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [lengthCm, setLengthCm] = useState("");
  const [widthCm, setWidthCm] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [amountUsd, setAmountUsd] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!shipment) return;
    setOrigin(shipment.origin || "");
    setDestination(shipment.destination || "");
    setSenderName(shipment.senderName || "");
    setSenderPhone(shipment.senderPhone || "");
    setSenderEmail(shipment.senderEmail || "");
    setSenderAddress(shipment.senderAddress || shipment.origin || "");
    setRecipientName(shipment.recipientName || shipment.recipient || "");
    setRecipientPhone(shipment.recipientPhone || "");
    setRecipientEmail(shipment.recipientEmail || "");
    setCarrier(shipment.carrier || "NecoShip");
    setServiceType(shipment.serviceType || "EXPRESS_AIR");
    setItemName(shipment.itemName || shipment.commodity || "");
    setWeightKg(shipment.weightKg != null ? String(shipment.weightKg) : "");
    setLengthCm(shipment.lengthCm != null ? String(shipment.lengthCm) : "");
    setWidthCm(shipment.widthCm != null ? String(shipment.widthCm) : "");
    setHeightCm(shipment.heightCm != null ? String(shipment.heightCm) : "");
    setAmountUsd(shipment.amountCents != null ? (shipment.amountCents / 100).toFixed(2) : "");
    setCurrency(shipment.currency || "USD");
    setDeliveryInstructions(shipment.deliveryInstructions || "");
  }, [shipment]);

  if (!shipment) return null;

  const handleSave = async () => {
    setSaving(true);
    const parsedAmount = amountUsd.trim() ? Math.round(Number(amountUsd) * 100) : null;
    const res = await apiFetch(`/api/admin/shipments/${encodeURIComponent(shipment.trackingNumber)}`, {
      method: "PATCH",
      body: JSON.stringify({
        origin: origin.trim() || undefined,
        destination: destination.trim() || undefined,
        senderName: senderName.trim() || null,
        senderPhone: senderPhone.trim() || null,
        senderEmail: senderEmail.trim() || null,
        senderAddress: senderAddress.trim() || null,
        recipientName: recipientName.trim() || null,
        recipientPhone: recipientPhone.trim() || null,
        recipientEmail: recipientEmail.trim() || null,
        carrier: carrier.trim() || null,
        serviceType,
        itemName: itemName.trim() || null,
        commodity: itemName.trim() || null,
        weightKg: weightKg.trim() ? Number(weightKg) : null,
        lengthCm: lengthCm.trim() ? Number(lengthCm) : null,
        widthCm: widthCm.trim() ? Number(widthCm) : null,
        heightCm: heightCm.trim() ? Number(heightCm) : null,
        amountCents: parsedAmount != null && Number.isFinite(parsedAmount) ? parsedAmount : null,
        currency,
        deliveryInstructions: deliveryInstructions.trim() || null
      })
    });
    setSaving(false);

    if (!res.ok) {
      pushToast({ title: "Save failed", message: res.error, tone: "error" });
      return;
    }

    pushToast({
      title: "Shipment details updated",
      message: shipment.trackingNumber,
      tone: "success"
    });
    onSaved();
    onClose();
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete shipment ${shipment.trackingNumber}? This cannot be undone.`)) {
      return;
    }
    setDeleting(true);
    const res = await apiFetch(`/api/admin/shipments/${encodeURIComponent(shipment.trackingNumber)}`, {
      method: "DELETE"
    });
    setDeleting(false);
    if (!res.ok) {
      pushToast({ title: "Delete failed", message: res.error, tone: "error" });
      return;
    }
    pushToast({
      title: "Shipment deleted",
      message: shipment.trackingNumber,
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
      aria-label="Edit shipment"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-panel border border-ns-border bg-white p-5 shadow-overlay sm:max-w-2xl sm:rounded-panel sm:p-6 dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-brand-navy dark:text-white">
              Edit shipment details
            </h2>
            <p className="font-mono text-xs text-slate-500">{shipment.trackingNumber}</p>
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

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Origin
            </label>
            <Input value={origin} onChange={(e) => setOrigin(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Destination
            </label>
            <Input value={destination} onChange={(e) => setDestination(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Sender name
            </label>
            <Input value={senderName} onChange={(e) => setSenderName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Sender email
            </label>
            <Input type="email" value={senderEmail} onChange={(e) => setSenderEmail(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Sender phone
            </label>
            <Input value={senderPhone} onChange={(e) => setSenderPhone(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Sender address
            </label>
            <Input value={senderAddress} onChange={(e) => setSenderAddress(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Recipient name
            </label>
            <Input value={recipientName} onChange={(e) => setRecipientName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Recipient email
            </label>
            <Input
              type="email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Recipient phone
            </label>
            <Input value={recipientPhone} onChange={(e) => setRecipientPhone(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Carrier
            </label>
            <Input value={carrier} onChange={(e) => setCarrier(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Service type
            </label>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="focus-ring h-11 w-full rounded-input border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {SERVICE_TYPES.map((st) => (
                <option key={st} value={st}>
                  {st.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Item / commodity
            </label>
            <Input value={itemName} onChange={(e) => setItemName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Weight (kg)
            </label>
            <Input
              type="number"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Charge
              </label>
              <Input
                type="number"
                step="0.01"
                value={amountUsd}
                onChange={(e) => setAmountUsd(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="focus-ring h-11 w-full rounded-input border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Dimensions L × W × H (cm)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <Input
                type="number"
                placeholder="Length"
                value={lengthCm}
                onChange={(e) => setLengthCm(e.target.value)}
              />
              <Input
                type="number"
                placeholder="Width"
                value={widthCm}
                onChange={(e) => setWidthCm(e.target.value)}
              />
              <Input
                type="number"
                placeholder="Height"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Delivery instructions
            </label>
            <textarea
              value={deliveryInstructions}
              onChange={(e) => setDeliveryInstructions(e.target.value)}
              className="focus-ring min-h-[68px] w-full rounded-input border border-slate-300 p-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-ns-border pt-4 dark:border-slate-700">
          <Button
            type="button"
            variant="danger"
            onClick={handleDelete}
            disabled={deleting || saving}
          >
            <Trash2 size={15} aria-hidden />
            {deleting ? "Deleting…" : "Delete"}
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSave} disabled={saving || deleting}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
