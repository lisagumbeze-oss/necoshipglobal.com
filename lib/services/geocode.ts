import { lookupPortCoords, type GeoCoord } from "@/lib/maps/geo-ports";

const cache = new Map<string, GeoCoord | null>();
let lastRemoteAt = 0;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function throttleRemote() {
  const elapsed = Date.now() - lastRemoteAt;
  if (elapsed < 1100) {
    await sleep(1100 - elapsed);
  }
  lastRemoteAt = Date.now();
}

/** Parse pasted coordinates like "34.0522, -118.2437". */
export function parseCoordPair(input: string): GeoCoord | null {
  const trimmed = input.trim();
  const match = trimmed.match(/^(-?\d{1,2}(?:\.\d+)?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return [lat, lng];
}

async function geocodeWithNominatim(address: string): Promise<GeoCoord | null> {
  await throttleRemote();
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", address);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");

  const res = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
      "User-Agent": "NecoShipGlobal/1.0 (shipment-tracking)"
    }
  });
  if (!res.ok) return null;
  const data = (await res.json()) as Array<{ lat?: string; lon?: string }>;
  const hit = data[0];
  if (!hit?.lat || !hit?.lon) return null;
  const lat = Number(hit.lat);
  const lng = Number(hit.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return [lat, lng];
}

async function geocodeWithPhoton(address: string): Promise<GeoCoord | null> {
  await throttleRemote();
  const url = new URL("https://photon.komoot.io/api/");
  url.searchParams.set("q", address);
  url.searchParams.set("limit", "1");

  const res = await fetch(url.toString(), {
    headers: { Accept: "application/json" }
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    features?: Array<{ geometry?: { coordinates?: number[] } }>;
  };
  const coords = data.features?.[0]?.geometry?.coordinates;
  if (!coords || coords.length < 2) return null;
  const lng = Number(coords[0]);
  const lat = Number(coords[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return [lat, lng];
}

/** Resolve an address or place name to [lat, lng] with port cache + Nominatim/Photon fallback. */
export async function geocodeAddress(address: string): Promise<GeoCoord | null> {
  const trimmed = address.trim();
  if (!trimmed) return null;

  const key = trimmed.toLowerCase();
  if (cache.has(key)) return cache.get(key) ?? null;

  const port = lookupPortCoords(trimmed);
  if (port) {
    cache.set(key, port);
    return port;
  }

  const parsed = parseCoordPair(trimmed);
  if (parsed) {
    cache.set(key, parsed);
    return parsed;
  }

  const candidates = [trimmed];
  const commaParts = trimmed.split(",").map((p) => p.trim()).filter(Boolean);
  if (commaParts.length >= 2) {
    candidates.push(commaParts.slice(-2).join(", "));
  }

  for (const candidate of candidates) {
    try {
      let remote = await geocodeWithNominatim(candidate);
      if (!remote) {
        remote = await geocodeWithPhoton(candidate);
      }
      if (remote) {
        cache.set(key, remote);
        return remote;
      }
    } catch {
      try {
        const fallback = await geocodeWithPhoton(candidate);
        if (fallback) {
          cache.set(key, fallback);
          return fallback;
        }
      } catch {
        /* continue to next candidate */
      }
    }
  }

  cache.set(key, null);
  return null;
}
