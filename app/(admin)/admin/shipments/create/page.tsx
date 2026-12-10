"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarClock, Check, Plane, Ship, Truck } from "lucide-react";
import { Button, Card, Input } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";
import { useToast } from "@/components/feedback/toast-provider";

const STEPS = ["Parties & Route", "Freight & Cargo", "Review & Submit"] as const;
const SERVICE_MODES = [
  { id: "EXPRESS_AIR", label: "Express Air", icon: Plane },
  { id: "ECONOMY_AIR", label: "Economy Air", icon: Plane },
  { id: "OCEAN", label: "Ocean Freight", icon: Ship },
  { id: "GROUND", label: "Ground Linehaul", icon: Truck }
] as const;

export default function AdminCreateShipmentPage() {
  const { pushToast } = useToast();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [createdTracking, setCreatedTracking] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    origin: "London, UK",
    destination: "Frankfurt, DE",
    senderName: "",
    senderPhone: "",
    senderEmail: "",
    senderAddress: "",
    recipientName: "",
    recipientPhone: "",
    recipientEmail: "",
    deliveryInstructions: "",
    serviceType: "EXPRESS_AIR",
    carrier: "NecoShip",
    itemName: "",
    weightKg: "12.5",
    lengthCm: "40",
    widthCm: "30",
    heightCm: "25",
    pickupDateTime: "",
    shippingDateTime: "",
    estimatedDeliveryDateTime: ""
  });

  const toIsoOrUndefined = (localValue: string): string | undefined => {
    if (!localValue.trim()) return undefined;
    const d = new Date(localValue);
    return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
  };

  const formatLocalPreview = (localValue: string, fallback: string): string => {
    if (!localValue.trim()) return fallback;
    const d = new Date(localValue);
    return Number.isNaN(d.getTime()) ? fallback : d.toLocaleString();
  };

  const update = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const validateStep = (targetStep: number): boolean => {
    setError("");
    if (targetStep === 0) {
      if (!form.origin.trim() || !form.destination.trim() || !form.senderName.trim() || !form.recipientName.trim()) {
        setError("Origin, destination, sender name, and recipient name are required.");
        return false;
      }
      if (form.senderEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.senderEmail.trim())) {
        setError("Enter a valid sender email address.");
        return false;
      }
      if (form.recipientEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.recipientEmail.trim())) {
        setError("Enter a valid recipient email address.");
        return false;
      }
      return true;
    }
    if (targetStep === 1) {
      if (!form.itemName.trim()) {
        setError("Enter the cargo / item description.");
        return false;
      }
      if (Number(form.weightKg) <= 0 || !Number.isFinite(Number(form.weightKg))) {
        setError("Weight must be greater than 0 kg.");
        return false;
      }
      return true;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateStep(0) || !validateStep(1)) return;
    setSubmitting(true);
    setError("");

    const res = await apiFetch<{ trackingNumber: string }>("/api/admin/shipments", {
      method: "POST",
      body: JSON.stringify({
        origin: form.origin.trim(),
        destination: form.destination.trim(),
        senderName: form.senderName.trim(),
        senderPhone: form.senderPhone.trim() || undefined,
        senderEmail: form.senderEmail.trim() || undefined,
        senderAddress: form.senderAddress.trim() || form.origin.trim(),
        recipientName: form.recipientName.trim(),
        recipientPhone: form.recipientPhone.trim() || undefined,
        recipientEmail: form.recipientEmail.trim() || undefined,
        customerEmail: form.recipientEmail.trim() || undefined,
        deliveryInstructions: form.deliveryInstructions.trim() || undefined,
        serviceType: form.serviceType,
        carrier: form.carrier.trim() || "NecoShip",
        itemName: form.itemName.trim(),
        commodity: form.itemName.trim(),
        weightKg: Number(form.weightKg),
        lengthCm: Number(form.lengthCm) || undefined,
        widthCm: Number(form.widthCm) || undefined,
        heightCm: Number(form.heightCm) || undefined,
        pickedUpAt: toIsoOrUndefined(form.pickupDateTime),
        shippedAt: toIsoOrUndefined(form.shippingDateTime),
        eta: toIsoOrUndefined(form.estimatedDeliveryDateTime)
      })
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      pushToast({ title: "Creation failed", message: res.error, tone: "error" });
      return;
    }

    setCreatedTracking(res.data.trackingNumber);
    pushToast({
      title: "Shipment booked",
      message: `Tracking ${res.data.trackingNumber} created`,
      tone: "success"
    });
  };

  if (createdTracking) {
    return (
      <section className="mx-auto max-w-2xl space-y-4">
        <Card className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <Check size={24} />
          </div>
          <h1 className="font-display text-2xl font-bold text-brand-navy">Shipment created</h1>
          <p className="font-mono text-lg font-semibold text-brand-navy">{createdTracking}</p>
          <p className="text-sm text-slate-600">
            Tracking is now live and customer email notifications have been queued if a recipient email was provided.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href={`/admin/shipments/${createdTracking}` as never}
              className="inline-flex h-11 items-center rounded-button bg-brand-navy px-4 text-sm font-semibold text-white"
            >
              Open shipment
            </Link>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setCreatedTracking("");
                setStep(0);
              }}
            >
              Create another
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <DashboardPageHeader
        title="Create shipment wizard"
        description="Book a shipment on behalf of a customer with automatic label generation and tracking alerts."
        actions={
          <Link href={"/admin/shipments" as never} className="text-sm font-semibold text-brand-navy hover:underline">
            Back to register
          </Link>
        }
      />

      <div className="grid grid-cols-3 gap-2" role="list" aria-label="Creation steps">
        {STEPS.map((label, idx) => (
          <div
            key={label}
            role="listitem"
            className={`rounded-input px-3 py-2 text-center text-xs font-semibold sm:text-sm ${
              step === idx
                ? "bg-brand-navy text-white"
                : step > idx
                  ? "bg-brand-yellow text-brand-navy"
                  : "bg-slate-200 text-slate-600"
            }`}
          >
            {idx + 1}. {label}
          </div>
        ))}
      </div>

      <Card className="space-y-4">
        {step === 0 ? (
          <div className="space-y-5">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-navy">
                Sender (Origin)
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Sender name</label>
                  <Input value={form.senderName} onChange={(e) => update("senderName", e.target.value)} placeholder="Full name or company" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Sender email</label>
                  <Input type="email" value={form.senderEmail} onChange={(e) => update("senderEmail", e.target.value)} placeholder="sender@company.com" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Sender phone</label>
                  <Input value={form.senderPhone} onChange={(e) => update("senderPhone", e.target.value)} placeholder="+1 555 0100" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Origin city / port</label>
                  <Input value={form.origin} onChange={(e) => update("origin", e.target.value)} placeholder="Los Angeles, US" />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Sender street address (optional)</label>
                  <Input value={form.senderAddress} onChange={(e) => update("senderAddress", e.target.value)} placeholder="1200 Harbor Blvd, Los Angeles, CA" />
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t border-ns-border pt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-navy">
                Recipient (Destination)
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Recipient name</label>
                  <Input value={form.recipientName} onChange={(e) => update("recipientName", e.target.value)} placeholder="Full name or company" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Recipient email</label>
                  <Input type="email" value={form.recipientEmail} onChange={(e) => update("recipientEmail", e.target.value)} placeholder="name@company.com" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Recipient phone</label>
                  <Input value={form.recipientPhone} onChange={(e) => update("recipientPhone", e.target.value)} placeholder="+49 30 123456" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Destination address</label>
                  <Input value={form.destination} onChange={(e) => update("destination", e.target.value)} placeholder="Frankfurt, DE" />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Delivery instructions</label>
                  <Input value={form.deliveryInstructions} onChange={(e) => update("deliveryInstructions", e.target.value)} placeholder="Dock 4, signature required" />
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase text-slate-500">Service mode</label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {SERVICE_MODES.map((m) => {
                  const Icon = m.icon;
                  const active = form.serviceType === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => update("serviceType", m.id)}
                      className={`focus-ring flex flex-col items-center gap-1.5 rounded-card border p-3 text-xs font-semibold ${
                        active
                          ? "border-brand-navy bg-brand-navy/5 text-brand-navy"
                          : "border-ns-border text-slate-600"
                      }`}
                    >
                      <Icon size={18} />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Item / commodity</label>
                <Input value={form.itemName} onChange={(e) => update("itemName", e.target.value)} placeholder="e.g. Precision Sensors" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Carrier</label>
                <Input value={form.carrier} onChange={(e) => update("carrier", e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Weight (kg)</label>
                <Input type="number" step="0.1" value={form.weightKg} onChange={(e) => update("weightKg", e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Dimensions L × W × H (cm)</label>
                <div className="grid grid-cols-3 gap-2">
                  <Input type="number" value={form.lengthCm} onChange={(e) => update("lengthCm", e.target.value)} placeholder="L" />
                  <Input type="number" value={form.widthCm} onChange={(e) => update("widthCm", e.target.value)} placeholder="W" />
                  <Input type="number" value={form.heightCm} onChange={(e) => update("heightCm", e.target.value)} placeholder="H" />
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t border-ns-border pt-4">
              <div className="flex items-center gap-2">
                <CalendarClock size={16} className="text-brand-navy" aria-hidden />
                <p className="text-xs font-bold uppercase tracking-wider text-brand-navy">
                  Schedule &amp; Timestamps
                </p>
              </div>
              <p className="text-xs text-slate-500">
                Set the pickup, shipping, and estimated delivery dates and times. Leave blank to use default booking timestamps.
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500" htmlFor="pickup-datetime">
                    Pickup date &amp; time
                  </label>
                  <Input
                    id="pickup-datetime"
                    type="datetime-local"
                    value={form.pickupDateTime}
                    onChange={(e) => update("pickupDateTime", e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500" htmlFor="shipping-datetime">
                    Shipping date &amp; time
                  </label>
                  <Input
                    id="shipping-datetime"
                    type="datetime-local"
                    value={form.shippingDateTime}
                    onChange={(e) => update("shippingDateTime", e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-500" htmlFor="eta-datetime">
                    Estimated delivery date &amp; time
                  </label>
                  <Input
                    id="eta-datetime"
                    type="datetime-local"
                    value={form.estimatedDeliveryDateTime}
                    onChange={(e) => update("estimatedDeliveryDateTime", e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-3 text-sm">
            <h2 className="font-semibold text-brand-navy">Review booking summary</h2>
            <div className="grid gap-3 rounded-input border border-ns-border bg-slate-50 p-4 sm:grid-cols-2">
              <p><span className="text-slate-500">Lane:</span> {form.origin} → {form.destination}</p>
              <p><span className="text-slate-500">Sender:</span> {form.senderName} {form.senderEmail ? `(${form.senderEmail})` : ""}</p>
              <p><span className="text-slate-500">Sender phone/addr:</span> {[form.senderPhone, form.senderAddress].filter(Boolean).join(" · ") || form.origin}</p>
              <p><span className="text-slate-500">Recipient:</span> {form.recipientName} {form.recipientEmail ? `(${form.recipientEmail})` : ""}</p>
              <p><span className="text-slate-500">Item:</span> {form.itemName}</p>
              <p><span className="text-slate-500">Service:</span> {form.serviceType.replaceAll("_", " ")} · {form.carrier}</p>
              <p><span className="text-slate-500">Weight &amp; Dims:</span> {form.weightKg} kg · {form.lengthCm}×{form.widthCm}×{form.heightCm} cm</p>
              <p><span className="text-slate-500">Pickup date &amp; time:</span> {formatLocalPreview(form.pickupDateTime, "Not set")}</p>
              <p><span className="text-slate-500">Shipping date &amp; time:</span> {formatLocalPreview(form.shippingDateTime, "Now (on booking)")}</p>
              <p><span className="text-slate-500">Estimated delivery:</span> {formatLocalPreview(form.estimatedDeliveryDateTime, "Auto (+3 days)")}</p>
            </div>
          </div>
        ) : null}

        {error ? <p className="text-sm text-red-700">{error}</p> : null}

        <div className="flex items-center justify-between pt-2">
          <Button
            type="button"
            variant="secondary"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft size={15} /> Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button
              type="button"
              onClick={() => {
                if (validateStep(step)) setStep((s) => s + 1);
              }}
            >
              Continue <ArrowRight size={15} />
            </Button>
          ) : (
            <Button type="button" onClick={handleSubmit} disabled={submitting}>
              {submitting ? "Booking…" : "Confirm & book shipment"}
            </Button>
          )}
        </div>
      </Card>
    </section>
  );
}
