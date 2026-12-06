"use client";

import { useEffect, useState } from "react";
import { Layers, X } from "lucide-react";
import {
  isMapBasemapId,
  MAP_BASEMAPS,
  MAP_BASEMAP_IDS,
  type MapBasemapId
} from "@/lib/maps/map-config";
import { cn } from "@/lib/utils";

const MAP_TYPE_KEY = "ns-live-map-type";
const MAP_LABELS_KEY = "ns-live-map-labels";
const MAP_PORTS_KEY = "ns-live-map-ports";

function readStoredBasemap(): MapBasemapId {
  if (typeof window === "undefined") return "default";
  try {
    const value = window.localStorage.getItem(MAP_TYPE_KEY);
    return isMapBasemapId(value) ? value : "default";
  } catch {
    return "default";
  }
}

function readStoredFlag(key: string, fallback: boolean): boolean {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    if (value === "1") return true;
    if (value === "0") return false;
    return fallback;
  } catch {
    return fallback;
  }
}

export function useMapLayerPrefs(defaultShowPorts = false) {
  const [mapType, setMapType] = useState<MapBasemapId>("default");
  const [satelliteLabels, setSatelliteLabels] = useState(true);
  const [showPorts, setShowPorts] = useState(defaultShowPorts);
  const [layersOpen, setLayersOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setMapType(readStoredBasemap());
    setSatelliteLabels(readStoredFlag(MAP_LABELS_KEY, true));
    setShowPorts(readStoredFlag(MAP_PORTS_KEY, defaultShowPorts));
    setHydrated(true);
  }, [defaultShowPorts]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(MAP_TYPE_KEY, mapType);
      window.localStorage.setItem(MAP_LABELS_KEY, satelliteLabels ? "1" : "0");
      window.localStorage.setItem(MAP_PORTS_KEY, showPorts ? "1" : "0");
    } catch {
      /* ignore quota / private mode */
    }
  }, [mapType, satelliteLabels, showPorts, hydrated]);

  return {
    mapType,
    setMapType,
    satelliteLabels,
    setSatelliteLabels,
    showPorts,
    setShowPorts,
    layersOpen,
    setLayersOpen
  };
}

const PREVIEW: Record<MapBasemapId, string> = {
  default: "linear-gradient(160deg, #e2e8f0 0%, #f8fafc 60%, #cbd5e1 100%)",
  dark: "radial-gradient(circle at 30% 20%, #1e3a6e 0%, #062853 60%, #041730 100%)",
  satellite:
    "radial-gradient(circle at 40% 35%, #3d7a4a 0%, #1a4a32 45%, #0e2a28 80%)",
  terrain: "linear-gradient(180deg, #dce8c8 0%, #f4f1e8 45%, #c8e0b0 100%)"
};

function DetailToggle({
  label,
  checked,
  disabled,
  onChange
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "focus-ring flex min-h-touch w-full items-center justify-between rounded-card border px-3 py-2 text-sm transition-colors",
        disabled && "cursor-not-allowed opacity-40",
        checked && !disabled
          ? "border-brand-navy bg-brand-navy/5 text-brand-navy dark:border-brand-yellow dark:bg-brand-yellow/10 dark:text-white"
          : "border-ns-border bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
      )}
    >
      <span>{label}</span>
      <span
        className={cn(
          "relative h-5 w-10 rounded-full transition-colors",
          checked && !disabled ? "bg-brand-navy dark:bg-brand-yellow" : "bg-slate-300 dark:bg-slate-600"
        )}
        aria-hidden
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform dark:bg-brand-navy",
            checked && !disabled ? "translate-x-5" : "translate-x-0.5"
          )}
        />
      </span>
    </button>
  );
}

export function MapLayersControl({
  mapType,
  onMapTypeChange,
  satelliteLabels,
  onSatelliteLabelsChange,
  showPorts,
  onShowPortsChange,
  layersOpen,
  onLayersOpenChange
}: {
  mapType: MapBasemapId;
  onMapTypeChange: (id: MapBasemapId) => void;
  satelliteLabels: boolean;
  onSatelliteLabelsChange: (value: boolean) => void;
  showPorts: boolean;
  onShowPortsChange: (value: boolean) => void;
  layersOpen: boolean;
  onLayersOpenChange: (open: boolean) => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={() => onLayersOpenChange(!layersOpen)}
        className="focus-ring absolute bottom-3 left-3 z-10 flex min-h-9 items-center gap-1.5 rounded-input border border-ns-border bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-brand-navy shadow-card backdrop-blur hover:bg-white dark:border-slate-700 dark:bg-slate-900/95 dark:text-white"
        aria-label="Map type and layers"
      >
        <Layers className="h-3.5 w-3.5 text-brand-navy dark:text-brand-yellow" />
        Map layers
      </button>

      {layersOpen ? (
        <div
          role="dialog"
          aria-label="Map layers"
          className="absolute bottom-14 left-3 z-20 w-72 rounded-card border border-ns-border bg-white p-3 shadow-overlay dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-navy dark:text-white">
              Map type
            </p>
            <button
              type="button"
              onClick={() => onLayersOpenChange(false)}
              className="focus-ring rounded-input p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close map layers"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {MAP_BASEMAP_IDS.map((id) => {
              const item = MAP_BASEMAPS[id];
              const active = mapType === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onMapTypeChange(id)}
                  className={cn(
                    "focus-ring flex flex-col items-start gap-1.5 rounded-input border p-1.5 text-left transition",
                    active
                      ? "border-brand-navy ring-1 ring-brand-navy dark:border-brand-yellow dark:ring-brand-yellow"
                      : "border-ns-border hover:border-slate-400 dark:border-slate-700"
                  )}
                >
                  <span
                    className="h-10 w-full rounded-sm border border-black/10"
                    style={{ background: PREVIEW[id] }}
                  />
                  <span className="text-xs font-medium text-brand-navy dark:text-slate-100">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 space-y-2 border-t border-ns-border pt-3 dark:border-slate-700">
            <DetailToggle
              label="Satellite labels"
              checked={satelliteLabels}
              disabled={mapType !== "satellite"}
              onChange={onSatelliteLabelsChange}
            />
            <DetailToggle label="Port & hub pins" checked={showPorts} onChange={onShowPortsChange} />
          </div>
        </div>
      ) : null}
    </>
  );
}
