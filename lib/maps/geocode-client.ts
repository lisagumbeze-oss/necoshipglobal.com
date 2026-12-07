import { lookupPortCoords, type GeoCoord } from "@/lib/maps/geo-ports";

const memoryCache = new Map<string, GeoCoord | null>();
const inflight = new Map<string, Promise<GeoCoord | null>>();

function parseCoordPairClient(input: string): GeoCoord | null {
  const match = input.trim().match(/^(-?\d{1,2}(?:\.\d+)?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return [lat, lng];
}

export function resolveKnownPlaceSync(address: string | null | undefined): GeoCoord | null {
  const trimmed = address?.trim() ?? "";
  if (!trimmed || trimmed === "—") return null;
  const fromPort = lookupPortCoords(trimmed);
  if (fromPort) return fromPort;
  return parseCoordPairClient(trimmed);
}

/** Resolve an address to [lat, lng] via synchronous port lookup + /api/geocode with client caching. */
export async function geocodeAddressClient(address: string): Promise<GeoCoord | null> {
  const trimmed = address.trim();
  if (!trimmed || trimmed === "—") return null;

  const known = resolveKnownPlaceSync(trimmed);
  if (known) return known;

  const key = trimmed.toLowerCase();
  if (memoryCache.has(key)) return memoryCache.get(key) ?? null;

  const existing = inflight.get(key);
  if (existing) return existing;

  const request = (async () => {
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(trimmed)}`);
      if (!res.ok) {
        memoryCache.set(key, null);
        return null;
      }
      const raw = (await res.json()) as
        | { ok?: boolean; data?: { lat?: number | null; lng?: number | null; found?: boolean } }
        | { lat?: number | null; lng?: number | null; found?: boolean };
      const data = "data" in raw && raw.data ? raw.data : (raw as { lat?: number | null; lng?: number | null; found?: boolean });
      if (!data.found || data.lat == null || data.lng == null) {
        memoryCache.set(key, null);
        return null;
      }
      const coords: GeoCoord = [Number(data.lat), Number(data.lng)];
      if (!Number.isFinite(coords[0]) || !Number.isFinite(coords[1])) {
        memoryCache.set(key, null);
        return null;
      }
      memoryCache.set(key, coords);
      return coords;
    } catch {
      memoryCache.set(key, null);
      return null;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, request);
  return request;
}
