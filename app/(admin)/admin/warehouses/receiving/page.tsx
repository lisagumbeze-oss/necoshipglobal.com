"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type LocationRow = {
  id: string;
  code: string;
  name: string;
};

export default function WarehouseReceivingPage() {
  const [locations, setLocations] = useState<LocationRow[]>([]);
  const [locationCode, setLocationCode] = useState("");
  const [tracking, setTracking] = useState("");
  const [sku, setSku] = useState("");
  const [bin, setBin] = useState("");
  const [notes, setNotes] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ locations: LocationRow[] }>("/api/admin/warehouse").then((res) => {
      if (!active) return;
      if (res.ok) {
        const list = res.data.locations ?? [];
        setLocations(list);
        if (list[0]?.code) setLocationCode(list[0].code);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function submitArrival() {
    if (!tracking.trim() && !sku.trim()) {
      setNotice("Enter a tracking number or SKU.");
      return;
    }
    if (!locationCode) {
      setNotice("No warehouse facility configured in the database.");
      return;
    }
    setBusy(true);
    setNotice("");
    const res = await apiFetch("/api/admin/warehouse", {
      method: "POST",
      body: JSON.stringify({
        direction: "INBOUND",
        sku: sku.trim() || tracking.trim(),
        quantity: 1,
        locationCode,
        binCode: bin.trim() || undefined,
        trackingNumber: tracking.trim() || undefined,
        notes: notes.trim() || undefined
      })
    });
    setBusy(false);
    if (!res.ok) {
      setNotice(res.error || "Could not record arrival.");
      return;
    }
    setNotice("Inbound movement recorded to database.");
    setTracking("");
    setSku("");
    setNotes("");
  }

  return (
    <section className="mx-auto max-w-ns-xl space-y-5">
      <DashboardPageHeader
        title="Inbound receiving"
        description="Log arriving parcels and inventory into database warehouse facilities."
      />
      <Card className="space-y-3">
        <Input
          aria-label="Tracking number"
          placeholder="Tracking number"
          value={tracking}
          onChange={(e) => setTracking(e.target.value)}
        />
        <Input
          aria-label="SKU or package identifier"
          placeholder="SKU / package identifier"
          value={sku}
          onChange={(e) => setSku(e.target.value)}
        />
        <select
          className="focus-ring h-11 w-full rounded-input border border-slate-300 bg-white px-3 text-sm"
          aria-label="Facility"
          value={locationCode}
          onChange={(e) => setLocationCode(e.target.value)}
        >
          {locations.length === 0 ? (
            <option value="">No warehouse locations configured</option>
          ) : (
            locations.map((w) => (
              <option key={w.code} value={w.code}>
                {w.code} — {w.name}
              </option>
            ))
          )}
        </select>
        <Input
          aria-label="Storage bin"
          value={bin}
          onChange={(e) => setBin(e.target.value)}
          placeholder="Assigned bin (optional)"
        />
        <textarea
          className="focus-ring min-h-[80px] w-full rounded-input border border-slate-300 p-3 text-sm"
          placeholder="Receiving notes"
          aria-label="Receiving notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <Button type="button" disabled={busy || locations.length === 0} onClick={() => void submitArrival()}>
          {busy ? "Recording…" : "Confirm arrival"}
        </Button>
        {notice ? <p className="text-sm text-slate-600">{notice}</p> : null}
      </Card>
    </section>
  );
}
