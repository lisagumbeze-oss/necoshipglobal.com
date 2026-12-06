export type MapBasemapId = "default" | "dark" | "satellite" | "terrain";

export type MapTileSource = {
  tiles: string[];
  attribution: string;
  maxzoom?: number;
};

export type MapBasemapConfig = {
  id: MapBasemapId;
  label: string;
  base: MapTileSource;
  labelsOverlay?: MapTileSource;
};

const OSM_SOURCE: MapTileSource = {
  tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  maxzoom: 19
};

const CARTO_DARK: MapTileSource = {
  tiles: [
    "https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
    "https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
    "https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"
  ],
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  maxzoom: 20
};

const ESRI_IMAGERY: MapTileSource = {
  tiles: [
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
  ],
  attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
  maxzoom: 19
};

const CARTO_LABELS: MapTileSource = {
  tiles: [
    "https://a.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}.png",
    "https://b.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}.png"
  ],
  attribution: '&copy; <a href="https://carto.com/attributions">CARTO</a>',
  maxzoom: 20
};

const CARTO_VOYAGER: MapTileSource = {
  tiles: [
    "https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
    "https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png"
  ],
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  maxzoom: 20
};

export const MAP_BASEMAPS: Record<MapBasemapId, MapBasemapConfig> = {
  default: {
    id: "default",
    label: "Default",
    base: OSM_SOURCE
  },
  dark: {
    id: "dark",
    label: "Dark Ops",
    base: CARTO_DARK
  },
  satellite: {
    id: "satellite",
    label: "Satellite",
    base: ESRI_IMAGERY,
    labelsOverlay: CARTO_LABELS
  },
  terrain: {
    id: "terrain",
    label: "Terrain",
    base: CARTO_VOYAGER
  }
};

export const MAP_BASEMAP_IDS: MapBasemapId[] = ["default", "dark", "satellite", "terrain"];

export function isMapBasemapId(value: string | null | undefined): value is MapBasemapId {
  return value === "default" || value === "dark" || value === "satellite" || value === "terrain";
}

export function buildMapLibreStyle(basemap: MapBasemapId, satelliteLabels: boolean) {
  const cfg = MAP_BASEMAPS[basemap] ?? MAP_BASEMAPS.default;
  const sources: Record<string, unknown> = {
    "ns-base": {
      type: "raster",
      tiles: cfg.base.tiles,
      tileSize: 256,
      attribution: cfg.base.attribution,
      maxzoom: cfg.base.maxzoom ?? 19
    }
  };
  const layers: Array<Record<string, unknown>> = [
    {
      id: "ns-base-layer",
      type: "raster",
      source: "ns-base"
    }
  ];

  if (basemap === "satellite" && satelliteLabels && cfg.labelsOverlay) {
    sources["ns-labels"] = {
      type: "raster",
      tiles: cfg.labelsOverlay.tiles,
      tileSize: 256,
      attribution: cfg.labelsOverlay.attribution,
      maxzoom: cfg.labelsOverlay.maxzoom ?? 19
    };
    layers.push({
      id: "ns-labels-layer",
      type: "raster",
      source: "ns-labels",
      paint: { "raster-opacity": 0.92 }
    });
  }

  return {
    version: 8 as const,
    sources,
    layers
  };
}
