"use client";

import { useState } from "react";
import { Calculator, Plane, Ship, Train, Truck } from "lucide-react";
import { Button, Card, Input } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type Mode = "Air" | "Ocean" | "Rail" | "Road";

const CARRIERS: Array<{
  name: string;
  rates: Record<Mode, number>;
  transit: Record<Mode, string>;
}> = [
  {
    name: "NecoShip Priority",
    rates: { Air: 11.4, Ocean: 1.65, Rail: 3.4, Road: 5.9 },
    transit: { Air: "2–3d", Ocean: "14–20d", Rail: "10–15d", Road: "4–7d" }
  },
  {
    name: "DHL Express",
    rates: { Air: 12.5, Ocean: 2.1, Rail: 4.2, Road: 6.8 },
    transit: { Air: "2–3d", Ocean: "15–25d", Rail: "12–18d", Road: "5–10d" }
  },
  {
    name: "FedEx Freight",
    rates: { Air: 11.8, Ocean: 1.9, Rail: 3.8, Road: 6.2 },
    transit: { Air: "2–4d", Ocean: "18–28d", Rail: "14–20d", Road: "6–12d" }
  },
  {
    name: "Maersk Line",
    rates: { Air: 14.2, Ocean: 1.5, Rail: 4.5, Road: 7.5 },
    transit: { Air: "3–5d", Ocean: "12–22d", Rail: "10–16d", Road: "4–8d" }
  }
];

const MODE_ICONS = { Air: Plane, Ocean: Ship, Rail: Train, Road: Truck } as const;

export default function AdminCalculatorPage() {
  const [origin, setOrigin] = useState("US");
  const [destination, setDestination] = useState("DE");
  const [weight, setWeight] = useState("250");
  const [dims, setDims] = useState({ l: "120", w: "80", h: "90" });
  const [mode, setMode] = useState<Mode>("Air");
  const [calculated, setCalculated] = useState(true);
  const [liveRates, setLiveRates] = useState<
    Array<{ serviceType: string; transitDays: number; amountCents: number }>
  >([]);

  const actualWeight = Math.max(0, Number(weight) || 0);
  const volumetricWeight =
    ((Number(dims.l) || 0) * (Number(dims.w) || 0) * (Number(dims.h) || 0)) / 5000;
  const chargeableWeight = Math.max(actualWeight, volumetricWeight);

  const sortedCarriers = [...CARRIERS].sort((a, b) => a.rates[mode] - b.rates[mode]);
  const bestCarrier = sortedCarriers[0]!;

  const fetchLiveQuotes = async () => {
    setCalculated(true);
    const res = await apiFetch<{
      rates: Array<{ serviceType: string; transitDays: number; amountCents: number }>;
    }>("/api/quotes", {
      method: "POST",
      body: JSON.stringify({
        originCountry: origin.slice(0, 2).toUpperCase() || "US",
        originCity: origin || "Origin",
        destCountry: destination.slice(0, 2).toUpperCase() || "DE",
        destCity: destination || "Destination",
        weightKg: Math.max(1, chargeableWeight),
        lengthCm: Number(dims.l) || undefined,
        widthCm: Number(dims.w) || undefined,
        heightCm: Number(dims.h) || undefined
      })
    });
    if (res.ok && Array.isArray(res.data.rates)) {
      setLiveRates(res.data.rates);
    }
  };

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <DashboardPageHeader
        title="Volumetric & Carrier Cost Calculator"
        description="Compare multi-carrier rates using actual vs volumetric chargeable weight (L × W × H / 5000)."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="font-semibold text-brand-navy">Cargo profile</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Origin</label>
              <Input value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="US" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Destination</label>
              <Input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="DE" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Actual weight (kg)</label>
            <Input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Dimensions (L × W × H cm)</label>
            <div className="grid grid-cols-3 gap-2">
              <Input type="number" value={dims.l} onChange={(e) => setDims((p) => ({ ...p, l: e.target.value }))} placeholder="L" />
              <Input type="number" value={dims.w} onChange={(e) => setDims((p) => ({ ...p, w: e.target.value }))} placeholder="W" />
              <Input type="number" value={dims.h} onChange={(e) => setDims((p) => ({ ...p, h: e.target.value }))} placeholder="H" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Transport mode</label>
            <div className="grid grid-cols-4 gap-2">
              {(["Ocean", "Air", "Rail", "Road"] as const).map((m) => {
                const Icon = MODE_ICONS[m];
                const active = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`focus-ring flex flex-col items-center gap-1 rounded-card border p-2.5 text-xs font-semibold ${
                      active
                        ? "border-brand-navy bg-brand-navy/5 text-brand-navy"
                        : "border-ns-border text-slate-600"
                    }`}
                  >
                    <Icon size={16} />
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          <Button type="button" className="w-full" onClick={fetchLiveQuotes}>
            <Calculator size={16} /> Calculate & Fetch Live Quotes
          </Button>
        </Card>

        {calculated && chargeableWeight > 0 ? (
          <div className="space-y-4">
            <Card className="space-y-3">
              <h2 className="font-semibold text-brand-navy">Carrier matrix ({mode})</h2>
              <div className="space-y-2.5">
                {sortedCarriers.map((carrier) => {
                  const rate = carrier.rates[mode];
                  const estCost = Math.round(chargeableWeight * rate);
                  return (
                    <div
                      key={carrier.name}
                      className="flex items-center justify-between rounded-input border border-ns-border bg-slate-50 px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-brand-navy">{carrier.name}</p>
                        <p className="text-xs text-slate-500">Est. {carrier.transit[mode]}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-lg font-bold text-brand-navy">
                          ${estCost.toLocaleString()}
                        </p>
                        <p className="text-xs text-slate-500">${rate.toFixed(2)}/kg</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="space-y-2 text-sm">
              <h3 className="font-semibold text-brand-navy">Chargeable weight breakdown</h3>
              <div className="flex justify-between text-slate-600">
                <span>Actual weight</span>
                <span>{actualWeight.toFixed(1)} kg</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Volumetric weight</span>
                <span>{volumetricWeight.toFixed(1)} kg</span>
              </div>
              <div className="flex justify-between font-semibold text-brand-navy">
                <span>Chargeable weight</span>
                <span>{chargeableWeight.toFixed(1)} kg</span>
              </div>
              <div className="flex justify-between border-t border-ns-border pt-2 font-semibold text-emerald-700">
                <span>Best benchmark ({bestCarrier.name})</span>
                <span>${Math.round(chargeableWeight * bestCarrier.rates[mode]).toLocaleString()}</span>
              </div>
            </Card>

            {liveRates.length > 0 ? (
              <Card className="space-y-2 text-sm">
                <h3 className="font-semibold text-brand-navy">Live NecoShip Quote API rates</h3>
                {liveRates.map((r) => (
                  <div key={r.serviceType} className="flex justify-between border-b border-slate-100 py-1.5 last:border-0">
                    <span>{r.serviceType.replaceAll("_", " ")} ({r.transitDays}d)</span>
                    <span className="font-semibold text-brand-navy">${(r.amountCents / 100).toFixed(2)}</span>
                  </div>
                ))}
              </Card>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
