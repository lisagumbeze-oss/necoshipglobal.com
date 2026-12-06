import { describe, expect, it } from "vitest";
import { buildTrackingGeo } from "@/lib/maps/tracking-geo";
import { buildGeodesicRoute, geodesicSegment, lookupPortCoords } from "@/lib/maps/geo-ports";
import { parseCoordPair } from "@/lib/services/geocode";

describe("buildTrackingGeo", () => {
  it("returns empty when events lack coordinates", () => {
    const result = buildTrackingGeo([
      { id: "1", description: "Booked", location: "Los Angeles, US" },
      { id: "2", description: "In transit", location: "Chicago, US" }
    ]);
    expect(result.hasCoordinates).toBe(false);
    expect(result.points).toHaveLength(0);
    expect(result.route).toHaveLength(0);
  });

  it("builds points and polyline from chronological coordinates", () => {
    const result = buildTrackingGeo([
      { id: "a", label: "LAX", lat: 33.94, lng: -118.4 },
      { id: "b", description: "ORD", lat: 41.97, lng: -87.9 },
      { id: "c", location: "No coords" }
    ]);
    expect(result.hasCoordinates).toBe(true);
    expect(result.points).toHaveLength(2);
    expect(result.route).toEqual([
      [-118.4, 33.94],
      [-87.9, 41.97]
    ]);
    expect(result.points[0]?.label).toBe("LAX");
  });

  it("rejects invalid coordinate pairs", () => {
    const result = buildTrackingGeo([
      { id: "bad", lat: 120, lng: -118 },
      { id: "ok", lat: 34.05, lng: -118.24, label: "LA" }
    ]);
    expect(result.points).toHaveLength(1);
    expect(result.route).toHaveLength(0);
  });
});

describe("geo-ports and geocode helpers", () => {
  it("resolves known ports and cities", () => {
    expect(lookupPortCoords("Los Angeles, US")).toEqual([34.0522, -118.2437]);
    expect(lookupPortCoords("Port of Singapore")).toEqual([1.3521, 103.8198]);
    expect(lookupPortCoords("Unknown Middle Earth")).toBeNull();
  });

  it("parses lat/lng pairs and rejects out-of-range coordinates", () => {
    expect(parseCoordPair("34.0522, -118.2437")).toEqual([34.0522, -118.2437]);
    expect(parseCoordPair("95.0, 10.0")).toBeNull();
    expect(parseCoordPair("not coords")).toBeNull();
  });

  it("interpolates smooth geodesic routes", () => {
    const seg = geodesicSegment([34.05, -118.24], [51.5, -0.12], 10);
    expect(seg).toHaveLength(11);
    const route = buildGeodesicRoute(
      [
        [-118.24, 34.05],
        [-0.12, 51.5]
      ],
      10
    );
    expect(route).toHaveLength(11);
    expect(route[0]![0]).toBeCloseTo(-118.24, 2);
  });
});
