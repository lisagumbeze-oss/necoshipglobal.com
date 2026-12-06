"use client";

import { useEffect, useState } from "react";
import { Bell, Download, Map, Package, Star } from "lucide-react";
import { Button, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { BRAND } from "@/lib/brand";

const FEATURES = [
  { icon: Map, title: "Live Map", desc: "Real-time route checkpoints & hold callouts on the go" },
  { icon: Bell, title: "Push Alerts", desc: "Instant milestone notifications for ops & drivers" },
  { icon: Package, title: "Barcode Scan", desc: "Scan waybills to pull up manifests instantly" },
  { icon: Star, title: "Watchlist", desc: "Pin priority lanes and customs holds" }
];

export default function AdminMobilePage() {
  const [screen, setScreen] = useState<"dashboard" | "map" | "notifications">("dashboard");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    void import("qrcode").then((QRCode) => {
      QRCode.toDataURL(`${BRAND.websiteUrl}/tracking`, { width: 160, margin: 1 }).then((url) => {
        if (!cancelled) setQrDataUrl(url);
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <DashboardPageHeader
        title="Mobile Companion"
        description="Driver & field operations mobile experience preview with QR quick-launch."
        actions={
          <div className="flex gap-2">
            <Button type="button">
              <Download size={15} /> App Store
            </Button>
            <Button type="button" variant="secondary">
              <Download size={15} /> Play Store
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex justify-center lg:col-span-1">
          <div className="relative h-[520px] w-[268px] rounded-[38px] border-4 border-slate-700 bg-brand-navy p-3 shadow-overlay">
            <div className="absolute left-1/2 top-0 z-10 h-5 w-28 -translate-x-1/2 rounded-b-xl bg-slate-700" />
            <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-[#041730] p-4 text-white">
              <div className="mb-4 flex items-center justify-between pt-2 text-[10px] text-slate-300">
                <span>9:41</span>
                <span>5G · 100%</span>
              </div>
              <p className="font-display text-base font-bold">
                Neco<span className="text-brand-yellow">Ship</span>
              </p>

              {screen === "dashboard" ? (
                <div className="mt-3 space-y-2.5">
                  <div className="rounded-xl border border-brand-yellow/30 bg-brand-yellow/10 p-3">
                    <p className="text-[11px] text-brand-yellow">Active Shipments</p>
                    <p className="text-2xl font-bold">14</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <p className="text-slate-400">Delivered</p>
                      <p className="text-base font-bold text-emerald-400">9</p>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <p className="text-slate-400">On Hold</p>
                      <p className="text-base font-bold text-amber-400">2</p>
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-2 text-xs">
                    <p className="text-slate-400">Watchlist</p>
                    {["NS-DEMO-1001", "NS-DEMO-1002"].map((id) => (
                      <div key={id} className="flex justify-between rounded-lg bg-white/5 px-2.5 py-2">
                        <span className="font-mono text-brand-yellow">{id}</span>
                        <span className="text-emerald-400">In Transit</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {screen === "map" ? (
                <div className="mt-4 flex h-72 flex-col items-center justify-center rounded-xl border border-white/10 bg-white/5 p-4 text-center">
                  <Map className="mb-2 h-8 w-8 text-brand-yellow" />
                  <p className="text-xs font-semibold">Live Route Lanes</p>
                  <div className="mt-3 space-y-1.5 text-[11px] text-slate-300">
                    <p>LAX → FRA · Express Air</p>
                    <p>SIN → SYD · Ocean FCL</p>
                    <p>ORD → DFW · Ground</p>
                  </div>
                </div>
              ) : null}

              {screen === "notifications" ? (
                <div className="mt-4 space-y-2 text-xs">
                  <div className="rounded-lg border border-red-400/30 bg-red-500/10 p-2.5">
                    <p className="font-semibold text-red-200">Customs Hold Alert</p>
                    <p className="text-[11px] text-red-100/80">Invoice review requested at FRA</p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/5 p-2.5">
                    <p className="font-semibold">Delivered · NS-DEMO-1001</p>
                    <p className="text-[11px] text-slate-300">Signed at Dock 4</p>
                  </div>
                </div>
              ) : null}

              <div className="absolute bottom-0 left-0 right-0 flex h-12 items-center justify-around border-t border-white/10 bg-brand-navy/95">
                {(
                  [
                    { id: "dashboard", icon: Package },
                    { id: "map", icon: Map },
                    { id: "notifications", icon: Bell }
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setScreen(tab.id)}
                      className={`p-2 ${screen === tab.id ? "text-brand-yellow" : "text-slate-400"}`}
                      aria-label={tab.id}
                    >
                      <Icon size={18} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <Card className="space-y-3">
            <h2 className="font-semibold text-brand-navy">Field & driver capabilities</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.title} className="flex items-start gap-3 rounded-input border border-ns-border bg-slate-50 p-3">
                    <div className="rounded-input bg-brand-navy p-2 text-brand-yellow">
                      <Icon size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-brand-navy">{f.title}</p>
                      <p className="text-xs text-slate-600">{f.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="flex flex-wrap items-center gap-5">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR code to open NecoShip mobile tracking"
                className="h-32 w-32 rounded-input border border-ns-border p-1"
              />
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded-input bg-slate-100 text-xs text-slate-500">
                Generating QR…
              </div>
            )}
            <div className="space-y-1.5">
              <h3 className="font-semibold text-brand-navy">Scan to open Mobile Tracking</h3>
              <p className="text-xs text-slate-600">
                Point any iOS or Android camera at the QR code to launch {BRAND.name} live tracking.
              </p>
              <div className="flex gap-2 pt-1 text-[11px] font-medium text-slate-600">
                <span className="rounded-full border border-ns-border px-2.5 py-0.5">iOS 15+</span>
                <span className="rounded-full border border-ns-border px-2.5 py-0.5">Android 11+</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
