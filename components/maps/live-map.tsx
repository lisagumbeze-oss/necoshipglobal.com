"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { LiveMapPoint } from "@/lib/maps/tracking-geo";
import { buildMapLibreStyle, type MapBasemapId } from "@/lib/maps/map-config";
import { buildGeodesicRoute, PORT_COORDINATES } from "@/lib/maps/geo-ports";
import { geocodeAddressClient } from "@/lib/maps/geocode-client";
import { fetchSnappedRoute, formatRouteDuration } from "@/lib/maps/route-client";

const ROUTE_SOURCE = "neco-route";
const ROUTE_LAYER = "neco-route-line";
const ROUTE_GLOW_LAYER = "neco-route-glow";

const FACTORY_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></svg>';
const HOUSE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function truncateText(value: string, max = 72): string {
  const text = value.trim();
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}

export function LiveMap({
  points,
  route = [],
  className = "h-64",
  fitBounds = true,
  emptyMessage = "No map coordinates are available for this shipment yet.",
  basemap = "default",
  satelliteLabels = true,
  showPorts = false,
  serviceType,
  originAddress,
  destinationAddress,
  currentAddress,
  trackingNumber,
  itemName,
  status,
  alertMessage
}: {
  points: LiveMapPoint[];
  /** GeoJSON line positions as [lng, lat] pairs. */
  route?: Array<[number, number]>;
  className?: string;
  fitBounds?: boolean;
  emptyMessage?: string;
  basemap?: MapBasemapId;
  satelliteLabels?: boolean;
  showPorts?: boolean;
  serviceType?: string | null;
  originAddress?: string | null;
  destinationAddress?: string | null;
  currentAddress?: string | null;
  trackingNumber?: string | null;
  itemName?: string | null;
  status?: string | null;
  alertMessage?: string | null;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<{ remove: () => void; resize: () => void } | null>(null);
  const markersRef = useRef<Array<{ remove: () => void }>>([]);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [geocodedPoints, setGeocodedPoints] = useState<LiveMapPoint[]>([]);
  const [snappedRoute, setSnappedRoute] = useState<Array<[number, number]> | null>(null);
  const [routeDurationLabel, setRouteDurationLabel] = useState<string | null>(null);
  const reactId = useId();

  useEffect(() => {
    let cancelled = false;
    if (points.length >= 2 || (!originAddress && !destinationAddress && !currentAddress)) {
      setGeocodedPoints([]);
      return;
    }

    async function resolveMissing() {
      const resolved: LiveMapPoint[] = [];
      if (originAddress) {
        const c = await geocodeAddressClient(originAddress);
        if (c && !cancelled) {
          resolved.push({ id: "geo-origin", lat: c[0], lng: c[1], label: originAddress, kind: "origin" });
        }
      }
      if (currentAddress) {
        const c = await geocodeAddressClient(currentAddress);
        if (c && !cancelled) {
          resolved.push({ id: "geo-current", lat: c[0], lng: c[1], label: currentAddress, kind: "current" });
        }
      }
      if (destinationAddress) {
        const c = await geocodeAddressClient(destinationAddress);
        if (c && !cancelled) {
          resolved.push({
            id: "geo-destination",
            lat: c[0],
            lng: c[1],
            label: destinationAddress,
            kind: "destination"
          });
        }
      }
      if (!cancelled) setGeocodedPoints(resolved);
    }

    void resolveMissing();
    return () => {
      cancelled = true;
    };
  }, [points.length, originAddress, destinationAddress, currentAddress]);

  const effectivePoints = useMemo(() => {
    if (points.length > 0) return points;
    return geocodedPoints;
  }, [points, geocodedPoints]);

  const baseWaypoints = useMemo<Array<[number, number]>>(() => {
    if (route.length >= 2) return route;
    if (effectivePoints.length >= 2) {
      return effectivePoints.map((p) => [p.lng, p.lat]);
    }
    return [];
  }, [route, effectivePoints]);

  const isGroundMode = Boolean(serviceType && /GROUND|ROAD|LAST_MILE/i.test(serviceType));

  useEffect(() => {
    let cancelled = false;
    setSnappedRoute(null);
    setRouteDurationLabel(null);

    if (baseWaypoints.length < 2 || !isGroundMode) {
      return;
    }

    void fetchSnappedRoute(baseWaypoints).then((res) => {
      if (cancelled || !res) return;
      setSnappedRoute(res.coordinates);
      setRouteDurationLabel(formatRouteDuration(res.durationSec));
    });

    return () => {
      cancelled = true;
    };
  }, [baseWaypoints, isGroundMode]);

  const effectiveRoute = useMemo<Array<[number, number]>>(() => {
    if (snappedRoute && snappedRoute.length >= 2) return snappedRoute;
    if (baseWaypoints.length >= 2) {
      return isGroundMode ? baseWaypoints : buildGeodesicRoute(baseWaypoints, 22);
    }
    return [];
  }, [snappedRoute, baseWaypoints, isGroundMode]);

  const pointsKey = effectivePoints.map((p) => `${p.id}:${p.lat}:${p.lng}:${p.kind ?? ""}`).join("|");
  const routeKey = effectiveRoute.map((c) => `${c[0].toFixed(4)},${c[1].toFixed(4)}`).join("|");
  const isHold = Boolean(status && /HOLD|EXCEPTION/i.test(status));

  useEffect(() => {
    if (!effectivePoints.length && !showPorts) {
      setReady(false);
      setFailed(false);
      return;
    }

    let disposed = false;

    async function boot() {
      try {
        const maplibre = await import("maplibre-gl");
        if (!containerRef.current || disposed) return;

        const maplibregl = maplibre.default;
        markersRef.current.forEach((m) => m.remove());
        markersRef.current = [];
        if (mapRef.current) {
          mapRef.current.remove();
          mapRef.current = null;
        }

        const first = effectivePoints[0] ?? { lat: 20, lng: 0 };
        const style = buildMapLibreStyle(basemap, satelliteLabels);

        const map = new maplibregl.Map({
          container: containerRef.current,
          style: style as never,
          center: [first.lng, first.lat],
          zoom: effectivePoints.length === 1 ? 4 : 1.4,
          attributionControl: { compact: true }
        });

        map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), "top-right");

        map.on("load", () => {
          if (disposed) return;

          if (effectiveRoute.length >= 2) {
            map.addSource(ROUTE_SOURCE, {
              type: "geojson",
              data: {
                type: "Feature",
                properties: {},
                geometry: {
                  type: "LineString",
                  coordinates: effectiveRoute
                }
              }
            });
            map.addLayer({
              id: ROUTE_GLOW_LAYER,
              type: "line",
              source: ROUTE_SOURCE,
              paint: {
                "line-color": basemap === "dark" || basemap === "satellite" ? "#F8E000" : "#062853",
                "line-width": 6,
                "line-opacity": 0.16
              }
            });
            map.addLayer({
              id: ROUTE_LAYER,
              type: "line",
              source: ROUTE_SOURCE,
              paint: {
                "line-color": isHold
                  ? "#DC2626"
                  : basemap === "dark" || basemap === "satellite"
                    ? "#F8E000"
                    : "#0B1F3A",
                "line-width": 3,
                "line-opacity": 0.85,
                "line-dasharray": [2, 1.5]
              }
            });
          }

          const bounds = new maplibregl.LngLatBounds();

          effectivePoints.forEach((p, index) => {
            const isOrigin =
              p.kind === "origin" || (effectivePoints.length > 1 && index === 0 && p.kind !== "current");
            const isDestination = p.kind === "destination";
            const isLatest =
              p.kind === "current" || (!isDestination && index === effectivePoints.length - 1);

            const markerNode = document.createElement("div");

            if (isOrigin && !isLatest) {
              markerNode.className = "ns-map-endpoint ns-map-endpoint--origin";
              markerNode.innerHTML = `<span class="ns-map-endpoint__badge">${FACTORY_SVG}</span><span class="ns-map-endpoint__pointer"></span>`;
            } else if (isDestination && !isLatest) {
              markerNode.className = "ns-map-endpoint ns-map-endpoint--destination";
              markerNode.innerHTML = `<span class="ns-map-endpoint__badge">${HOUSE_SVG}</span><span class="ns-map-endpoint__pointer"></span>`;
            } else if (isLatest) {
              const callout = isHold
                ? `<span class="ns-map-hold-alert" aria-hidden="true">
                    <span class="ns-map-hold-alert__led"></span>
                    <span class="ns-map-hold-alert__body">
                      <span class="ns-map-hold-alert__title">${escapeHtml((status ?? "ON HOLD").replaceAll("_", " "))}</span>
                      ${trackingNumber ? `<span class="ns-map-hold-alert__id">${escapeHtml(trackingNumber)}</span>` : ""}
                      ${itemName ? `<span class="ns-map-hold-alert__item">${escapeHtml(truncateText(itemName, 40))}</span>` : ""}
                      <span class="ns-map-hold-alert__loc">${escapeHtml(truncateText(p.label, 48))}</span>
                      <span class="ns-map-hold-alert__msg">${escapeHtml(truncateText(alertMessage || "Action required — transit paused", 88))}</span>
                    </span>
                  </span>`
                : "";
              markerNode.className = `ns-map-live${isHold ? " ns-map-live--hold" : ""}`;
              markerNode.innerHTML = `${callout}<span class="ns-map-live__core">${isHold ? "!" : ""}</span><span class="ns-map-live__ping"></span>`;
            } else {
              markerNode.className =
                "h-3 w-3 rounded-full border-2 border-white bg-brand-yellow shadow-[0_0_0_4px_rgba(248,224,0,0.35)]";
            }

            markerNode.setAttribute("role", "img");
            markerNode.setAttribute("aria-label", p.label);

            const marker = new maplibregl.Marker({
              element: markerNode,
              anchor: (isOrigin || isDestination) && !isLatest ? "bottom" : "center"
            })
              .setLngLat([p.lng, p.lat])
              .setPopup(new maplibregl.Popup({ offset: 14 }).setText(p.label))
              .addTo(map);
            markersRef.current.push(marker);
            bounds.extend([p.lng, p.lat]);
          });

          if (showPorts) {
            Object.entries(PORT_COORDINATES).forEach(([portName, [lat, lng]]) => {
              const portNode = document.createElement("div");
              portNode.className =
                "h-2.5 w-2.5 rounded-full border border-white bg-sky-500/90 shadow-sm";
              portNode.title = portName;
              const marker = new maplibregl.Marker({ element: portNode })
                .setLngLat([lng, lat])
                .setPopup(new maplibregl.Popup({ offset: 10 }).setText(`Port / Hub: ${portName}`))
                .addTo(map);
              markersRef.current.push(marker);
              if (effectivePoints.length === 0) bounds.extend([lng, lat]);
            });
          }

          if (fitBounds && (effectivePoints.length > 0 || showPorts)) {
            if (effectivePoints.length === 1 && !showPorts) {
              map.setCenter([effectivePoints[0]!.lng, effectivePoints[0]!.lat]);
              map.setZoom(5);
            } else if (!bounds.isEmpty()) {
              map.fitBounds(bounds, { padding: 56, maxZoom: 8, duration: 0 });
            }
          }

          map.resize();
          setReady(true);
        });

        mapRef.current = map;
      } catch {
        if (!disposed) setFailed(true);
      }
    }

    void boot();

    return () => {
      disposed = true;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [
    pointsKey,
    routeKey,
    fitBounds,
    basemap,
    satelliteLabels,
    showPorts,
    isHold,
    trackingNumber,
    itemName,
    status,
    alertMessage,
    effectivePoints
  ]);

  if (!effectivePoints.length && !showPorts) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-input border border-dashed border-ns-border bg-brand-surface-muted p-6 text-center text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
          className
        )}
      >
        {emptyMessage}
      </div>
    );
  }

  if (failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-input border border-ns-border bg-brand-surface-muted p-6 text-center text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
          className
        )}
      >
        Map tiles could not load. Checkpoint details above remain authoritative.
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-input border border-ns-border bg-slate-100 dark:border-slate-700 dark:bg-slate-900",
        className
      )}
    >
      <div
        id={`neco-map-${reactId}`}
        ref={containerRef}
        className="h-full w-full"
        aria-label="Shipment route map"
      />
      {routeDurationLabel ? (
        <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-full bg-brand-navy/90 px-3 py-1 text-[11px] font-semibold text-white shadow-card">
          Est. drive: {routeDurationLabel}
        </div>
      ) : null}
      {!ready ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-100/70 text-xs text-slate-500 dark:bg-slate-900/70 dark:text-slate-300">
          Loading map…
        </div>
      ) : null}
    </div>
  );
}
