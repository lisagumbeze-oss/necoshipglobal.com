"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MapPin, Pencil } from "lucide-react";
import { Badge, Button, Card } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { LiveMap, MapErrorBoundary, MapLayersControl, useMapLayerPrefs, buildTrackingGeo } from "@/components/maps";
import { getAdminShipment } from "@/lib/demo/admin-fixtures";
import { apiFetch } from "@/lib/client-api";
import type { TrackingShipmentDto } from "@/lib/maps/serialize-tracking";
import {
  ShipmentStatusModal,
  type EditableAdminShipment
} from "@/components/admin/shipment-status-modal";
import { ShipmentEditModal } from "@/components/admin/shipment-edit-modal";

export default function AdminShipmentDetailPage() {
  const params = useParams<{ trackingId: string }>();
  const router = useRouter();
  const trackingId = decodeURIComponent(params.trackingId || "");
  const [liveShipment, setLiveShipment] = useState<TrackingShipmentDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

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

  const demoShipment = getAdminShipment(trackingId);

  const loadLive = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<TrackingShipmentDto>(
      `/api/admin/shipments/${encodeURIComponent(trackingId)}`
    );
    setLoading(false);
    if (res.ok) {
      setLiveShipment(res.data);
    } else {
      setLiveShipment(null);
    }
  }, [trackingId]);

  useEffect(() => {
    void loadLive();
  }, [loadLive]);

  const mapGeo = useMemo(
    () =>
      buildTrackingGeo(
        (liveShipment?.events ?? []).map((e, idx) => ({
          id: `${trackingId}-${idx}`,
          description: e.description,
          location: e.location,
          lat: e.lat,
          lng: e.lng
        }))
      ),
    [liveShipment, trackingId]
  );

  if (loading && !demoShipment) {
    return <p className="p-6 text-sm text-slate-600">Loading shipment…</p>;
  }

  if (!liveShipment && !demoShipment) {
    return (
      <section className="mx-auto max-w-3xl space-y-4">
        <DashboardPageHeader title="Shipment not found" description="No shipment matches this reference." />
        <Link href={"/admin/shipments" as never} className="text-sm font-semibold text-brand-navy hover:underline">
          Back to shipments
        </Link>
      </section>
    );
  }

  const editable: EditableAdminShipment | null = liveShipment
    ? {
        trackingNumber: liveShipment.trackingNumber,
        origin: liveShipment.origin ?? "",
        destination: liveShipment.destination ?? "",
        statusCode: liveShipment.status,
        status: liveShipment.status,
        progress: liveShipment.progress,
        eta: liveShipment.eta,
        currentLocation: liveShipment.currentLocation,
        senderName: liveShipment.senderName,
        senderPhone: liveShipment.senderPhone,
        senderEmail: liveShipment.senderEmail,
        senderAddress: liveShipment.senderAddress,
        recipientName: liveShipment.recipientName,
        deliveryInstructions: liveShipment.deliveryInstructions,
        carrier: liveShipment.carrier,
        serviceType: liveShipment.serviceType,
        weightKg: liveShipment.weightKg,
        lengthCm: liveShipment.lengthCm,
        widthCm: liveShipment.widthCm,
        heightCm: liveShipment.heightCm,
        amountCents: liveShipment.amountCents,
        currency: liveShipment.currency,
        itemName: liveShipment.itemName,
        commodity: liveShipment.commodity
      }
    : null;

  const displayOrigin = liveShipment?.origin ?? demoShipment?.origin ?? "—";
  const displayDest = liveShipment?.destination ?? demoShipment?.destination ?? "—";
  const displayStatus = liveShipment?.status ?? demoShipment?.status ?? "—";
  const timeline = liveShipment?.events?.length
    ? liveShipment.events.map((e) => ({
        at: e.occurredAt ? new Date(e.occurredAt).toLocaleString() : "—",
        label: e.description,
        location: e.location
      }))
    : [
        { at: demoShipment?.bookedAt ?? "—", label: "Booking recorded (demo)", location: demoShipment?.origin },
        { at: "—", label: `Current status: ${displayStatus} (demo)`, location: demoShipment?.destination }
      ];

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <DashboardPageHeader
        title={trackingId}
        description={`${displayOrigin} → ${displayDest}`}
        actions={
          <div className="flex flex-wrap gap-2">
            {editable ? (
              <>
                <Button type="button" onClick={() => setStatusModalOpen(true)}>
                  <MapPin size={15} /> Update status
                </Button>
                <Button type="button" variant="secondary" onClick={() => setEditModalOpen(true)}>
                  <Pencil size={15} /> Edit details
                </Button>
              </>
            ) : null}
            <Link href={"/admin/shipments" as never} className="inline-flex items-center px-3 text-sm font-semibold text-brand-navy hover:underline">
              Back
            </Link>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-2 text-sm">
          <h2 className="font-semibold text-brand-navy">Shipment summary</h2>
          <p>Sender: {liveShipment?.senderName ?? "—"} {liveShipment?.senderEmail ? `(${liveShipment.senderEmail})` : ""}</p>
          <p>Sender address: {liveShipment?.senderAddress ?? displayOrigin}</p>
          <p>Recipient: {liveShipment?.recipientName ?? demoShipment?.customer ?? "—"}</p>
          <p>Carrier: {liveShipment?.carrier ?? "NecoShip"}</p>
          <p>Service: {(liveShipment?.serviceType ?? demoShipment?.method ?? "—").replaceAll("_", " ")}</p>
          <p>Current location: {liveShipment?.currentLocation ?? "—"}</p>
          <p>ETA: {liveShipment?.eta ? new Date(liveShipment.eta).toLocaleDateString() : "—"}</p>
          <p>
            Status: <Badge>{displayStatus.replaceAll("_", " ")}</Badge>
          </p>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-semibold text-brand-navy">Live route map</h2>
          <div className="relative">
            <MapErrorBoundary resetKey={`${mapType}-${satelliteLabels}`}>
              <LiveMap
                className="h-64"
                points={mapGeo.points}
                route={mapGeo.route}
                basemap={mapType}
                satelliteLabels={satelliteLabels}
                showPorts={showPorts}
                serviceType={liveShipment?.serviceType}
                originAddress={displayOrigin}
                destinationAddress={displayDest}
                currentAddress={liveShipment?.currentLocation}
                trackingNumber={trackingId}
                itemName={liveShipment?.itemName || liveShipment?.commodity}
                status={displayStatus}
                alertMessage={liveShipment?.alertMessage}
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
        </Card>
      </div>

      <Card className="space-y-3">
        <h2 className="font-semibold text-brand-navy">Tracking timeline</h2>
        <ul className="space-y-2 text-sm">
          {timeline.map((t, idx) => (
            <li key={idx} className="rounded-md border border-slate-100 px-3 py-2">
              <p className="font-medium text-brand-navy">{t.label}</p>
              <p className="text-xs text-slate-500">
                {[t.location, t.at].filter(Boolean).join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      </Card>

      <ShipmentStatusModal
        shipment={statusModalOpen ? editable : null}
        onClose={() => setStatusModalOpen(false)}
        onSaved={loadLive}
      />
      <ShipmentEditModal
        shipment={editModalOpen ? editable : null}
        onClose={() => setEditModalOpen(false)}
        onSaved={() => {
          void loadLive();
          router.refresh();
        }}
      />
    </section>
  );
}
