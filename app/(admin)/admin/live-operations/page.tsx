"use client";

import Link from "next/link";
import { Badge, Button, Card, Input } from "@/components/design-system/ui";
import { Activity, Radio } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useMemo, useState } from "react";
import { useQuery } from "react-query";
import { apiQuery } from "@/lib/query-api";
import { useDashboardFilters } from "@/lib/dashboard-store";
import { LiveMap, MapErrorBoundary, MapLayersControl, useMapLayerPrefs } from "@/components/maps";

type LiveOpsRecord = {
  id: string;
  serviceType: string;
  serviceTypeCode?: string;
  carrier: string;
  region: string;
  route: string;
  origin?: string;
  destination?: string;
  currentLocation?: string | null;
  progress?: number;
  status: string;
  statusCode?: string;
  itemName?: string | null;
};

export default function LiveOperationsMapPage() {
  const { serviceType, carrier, region, setFilter, resetFilters } = useDashboardFilters();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const {
    mapType,
    setMapType,
    satelliteLabels,
    setSatelliteLabels,
    showPorts,
    setShowPorts,
    layersOpen,
    setLayersOpen
  } = useMapLayerPrefs(false);

  const query = useQuery(["live-ops", serviceType, carrier, region], () => {
    const params = new URLSearchParams();
    if (serviceType) params.set("serviceType", serviceType);
    if (region) params.set("region", region);
    if (carrier) params.set("carrier", carrier);
    const qs = params.toString();
    return apiQuery<LiveOpsRecord[]>(`/api/admin/live-ops${qs ? `?${qs}` : ""}`);
  });

  const rows = useMemo(() => query.data ?? [], [query.data]);

  const activeShipment = useMemo(
    () => rows.find((r) => r.id === selectedId) ?? rows[0] ?? null,
    [rows, selectedId]
  );

  const statusBreakdown = useMemo(() => {
    const inTransit = rows.filter((r) =>
      ["IN_TRANSIT", "PICKED_UP", "OUT_FOR_DELIVERY"].includes(r.statusCode ?? "")
    ).length;
    const delivered = rows.filter((r) => (r.statusCode ?? "") === "DELIVERED").length;
    const exceptions = rows.filter((r) => (r.statusCode ?? "") === "EXCEPTION").length;
    const holds = rows.filter((r) =>
      ["ON_HOLD", "CUSTOMS_HOLD"].includes(r.statusCode ?? "")
    ).length;
    const booked = Math.max(0, rows.length - inTransit - delivered - exceptions - holds);

    return [
      { name: "In Transit", value: inTransit, color: "#D4A72C" },
      { name: "Delivered", value: delivered, color: "#10B981" },
      { name: "Holds", value: holds, color: "#F59E0B" },
      { name: "Exceptions", value: exceptions, color: "#EF4444" },
      { name: "Booked", value: booked, color: "#3B82F6" }
    ].filter((s) => s.value > 0);
  }, [rows]);

  const escalationItems = useMemo(
    () =>
      rows
        .filter((record) =>
          ["EXCEPTION", "CUSTOMS_HOLD", "ON_HOLD"].includes(record.statusCode ?? "") ||
          record.status === "Exception" ||
          record.status === "Customs Hold" ||
          record.status === "On Hold"
        )
        .slice(0, 5),
    [rows]
  );

  return (
    <main className="min-h-screen bg-brand-surface p-4 md:p-8">
      <section className="mx-auto max-w-7xl space-y-4">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold text-brand-navy">Live Operations Map</h1>
            <p className="text-sm text-slate-600">
              Select any live database shipment below to inspect its route pins and status on the map.
            </p>
          </div>
          <Badge tone="info">
            <Radio size={14} /> {rows.length} live shipments
          </Badge>
        </header>

        <Card className="grid gap-3 md:grid-cols-4">
          <Input value={serviceType} onChange={(e) => setFilter("serviceType", e.target.value)} placeholder="Filter by service type" />
          <Input value={carrier} onChange={(e) => setFilter("carrier", e.target.value)} placeholder="Carrier" />
          <Input value={region} onChange={(e) => setFilter("region", e.target.value)} placeholder="Region" />
          <Button onClick={resetFilters}>
            <Activity size={16} /> Reset Filters
          </Button>
        </Card>

        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-brand-navy">
                {activeShipment ? `Route: ${activeShipment.id}` : "Live shipment map"}
              </p>
              {activeShipment ? (
                <Link
                  href={`/admin/shipments/${activeShipment.id}` as never}
                  className="text-xs font-semibold text-brand-navy hover:underline"
                >
                  Open shipment →
                </Link>
              ) : null}
            </div>
            <div className="relative">
              <MapErrorBoundary resetKey={`${activeShipment?.id ?? "none"}-${mapType}-${satelliteLabels}`}>
                <LiveMap
                  className="h-80"
                  points={[]}
                  basemap={mapType}
                  satelliteLabels={satelliteLabels}
                  showPorts={showPorts}
                  serviceType={activeShipment?.serviceTypeCode ?? activeShipment?.serviceType}
                  originAddress={activeShipment?.origin}
                  destinationAddress={activeShipment?.destination}
                  currentAddress={activeShipment?.currentLocation}
                  progress={activeShipment?.progress}
                  trackingNumber={activeShipment?.id}
                  itemName={activeShipment?.itemName}
                  status={activeShipment?.statusCode ?? activeShipment?.status}
                  emptyMessage="Select a shipment to plot its route."
                />
              </MapErrorBoundary>
              <MapLayersControl
                mapType={mapType}
                onMapTypeChange={setMapType}
                satelliteLabels={satelliteLabels}
                onSatelliteLabelsChange={setSatelliteLabels}
                showPorts={showPorts}
                onShowPortsChange={setShowPorts}
                layersOpen={layersOpen}
                onLayersOpenChange={setLayersOpen}
              />
            </div>
            {query.isLoading ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-12 animate-pulse rounded-input bg-slate-100" />
                ))}
              </div>
            ) : query.isError ? (
              <div className="rounded-input border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                Failed to load live operations feed. Please retry.
              </div>
            ) : rows.length === 0 ? (
              <div className="rounded-input border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
                No shipments stored in the database yet.
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {rows.map((shipment) => (
                  <button
                    key={shipment.id}
                    type="button"
                    onClick={() => setSelectedId(shipment.id)}
                    className={`rounded-input border p-2 text-left text-xs transition ${
                      activeShipment?.id === shipment.id
                        ? "border-brand-navy bg-brand-navy/5 font-semibold text-brand-navy"
                        : "border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <p className="font-mono font-semibold text-brand-navy">{shipment.id}</p>
                    <p className="mt-0.5 text-slate-600">
                      {shipment.route} · {shipment.status}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </Card>

          <div className="space-y-4">
            <Card className="space-y-3">
              <p className="font-semibold text-brand-navy">Shipment Status Mix</p>
              {statusBreakdown.length === 0 ? (
                <p className="text-sm text-slate-500">No shipment status data available yet.</p>
              ) : (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statusBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                        {statusBreakdown.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
            <Card className="space-y-2">
              <p className="font-semibold text-brand-navy">Hold & Escalation Queue</p>
              {escalationItems.length === 0 ? (
                <div className="rounded-input border border-slate-200 p-2 text-sm text-slate-600">
                  No active holds or exceptions.
                </div>
              ) : (
                escalationItems.map((item) => (
                  <Link
                    key={item.id}
                    href={`/admin/shipments/${item.id}` as never}
                    className="block rounded-input border border-slate-200 p-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <span className="font-mono font-semibold text-brand-navy">{item.id}</span> · {item.status}
                  </Link>
                ))
              )}
            </Card>
          </div>
        </div>
      </section>
    </main>
  );
}
