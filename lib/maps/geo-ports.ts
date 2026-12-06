/** Known city/port coordinates and geodesic route helpers. */

export type GeoCoord = [lat: number, lng: number];

export const PORT_COORDINATES: Record<string, GeoCoord> = {
  "Shanghai, CN": [31.2304, 121.4737],
  "Rotterdam, NL": [51.9244, 4.4777],
  "Singapore, SG": [1.3521, 103.8198],
  "Hamburg, DE": [53.5511, 9.9937],
  "Frankfurt, DE": [50.1109, 8.6821],
  "Tokyo, JP": [35.6762, 139.6503],
  "Mumbai, IN": [19.076, 72.8777],
  "Sao Paulo, BR": [-23.5505, -46.6333],
  "Busan, KR": [35.1796, 129.0756],
  "Melbourne, AU": [-37.8136, 144.9631],
  "Dubai, AE": [25.2048, 55.2708],
  "Los Angeles, US": [34.0522, -118.2437],
  "Chicago, US": [41.8781, -87.6298],
  "New York, US": [40.7128, -74.006],
  "Sydney, AU": [-33.8688, 151.2093],
  "London, UK": [51.5072, -0.1276],
  "Nairobi, KE": [-1.2921, 36.8219],
  "Miami, US": [25.7617, -80.1918],
  "Auckland, NZ": [-36.8485, 174.7633],
  "Lagos, NG": [6.5244, 3.3792],
  "Berlin, DE": [52.52, 13.405]
};

export function isValidGeoCoord(lat: unknown, lng: unknown): boolean {
  if (typeof lat !== "number" || typeof lng !== "number") return false;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

export function lookupPortCoords(place: string): GeoCoord | null {
  const trimmed = place.trim();
  if (!trimmed) return null;

  const exact = Object.keys(PORT_COORDINATES).find(
    (key) => key.toLowerCase() === trimmed.toLowerCase()
  );
  if (exact) return PORT_COORDINATES[exact];

  const lower = trimmed.toLowerCase();
  for (const [key, coord] of Object.entries(PORT_COORDINATES)) {
    const city = key.split(",")[0]?.trim().toLowerCase();
    if (city && lower.includes(city)) return coord;
  }

  return null;
}

export function interpolateCoords(
  origin: GeoCoord,
  destination: GeoCoord,
  progress: number
): GeoCoord {
  const t = Math.min(100, Math.max(0, progress)) / 100;
  return [
    origin[0] + (destination[0] - origin[0]) * t,
    origin[1] + (destination[1] - origin[1]) * t
  ];
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/** Great-circle points [lat, lng] between two coordinates. */
export function geodesicSegment(a: GeoCoord, b: GeoCoord, steps = 20): GeoCoord[] {
  const lat1 = toRad(a[0]);
  const lng1 = toRad(a[1]);
  const lat2 = toRad(b[0]);
  const lng2 = toRad(b[1]);
  const d =
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin((lat2 - lat1) / 2) ** 2 +
          Math.cos(lat1) * Math.cos(lat2) * Math.sin((lng2 - lng1) / 2) ** 2
      )
    );

  if (!Number.isFinite(d) || d < 1e-8) return [a, b];

  const out: GeoCoord[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const f = i / steps;
    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(lat1) * Math.cos(lng1) + B * Math.cos(lat2) * Math.cos(lng2);
    const y = A * Math.cos(lat1) * Math.sin(lng1) + B * Math.cos(lat2) * Math.sin(lng2);
    const z = A * Math.sin(lat1) + B * Math.sin(lat2);
    out.push([toDeg(Math.atan2(z, Math.sqrt(x * x + y * y))), toDeg(Math.atan2(y, x))]);
  }
  return out;
}

/** Convert [lng, lat][] waypoints into a smooth geodesic [lng, lat][] path for MapLibre. */
export function buildGeodesicRoute(lngLatPoints: Array<[number, number]>, steps = 20): Array<[number, number]> {
  if (lngLatPoints.length < 2) return lngLatPoints;
  const out: Array<[number, number]> = [];
  for (let i = 0; i < lngLatPoints.length - 1; i += 1) {
    const a = lngLatPoints[i]!;
    const b = lngLatPoints[i + 1]!;
    const seg = geodesicSegment([a[1], a[0]], [b[1], b[0]], steps).map(
      ([lat, lng]) => [lng, lat] as [number, number]
    );
    if (i > 0) seg.shift();
    out.push(...seg);
  }
  return out;
}
