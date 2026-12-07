import { describe, expect, it } from "vitest";
import {
  buildContexts,
  detectShipmentChanges,
  toShipmentEmailData
} from "@/lib/services/shipment-notifications";

describe("shipment notification diff engine", () => {
  it("detects status, location, and ETA changes independently", () => {
    const before = {
      id: "shp_1",
      trackingNumber: "NS-2026-1001",
      status: "IN_TRANSIT",
      origin: "Los Angeles, US",
      destination: "Frankfurt, DE",
      carrier: "NecoShip",
      serviceType: "EXPRESS_AIR",
      eta: "2026-12-20",
      progress: 45,
      currentLocation: "Chicago, US"
    };
    const after = {
      ...before,
      status: "ON_HOLD",
      eta: "2026-12-23",
      progress: 50,
      currentLocation: "London, UK"
    };
    const patch = {
      status: "ON_HOLD",
      eta: "2026-12-23",
      progress: 50,
      currentLocation: "London, UK"
    };

    const changes = detectShipmentChanges(before, after, patch, "Customs inspection required");
    expect(changes.statusChanged).toBe(true);
    expect(changes.positionChanged).toBe(true);
    expect(changes.etaChanged).toBe(true);
    expect(changes.previousStatus).toBe("IN_TRANSIT");
    expect(changes.previousEta).toBe("2026-12-20");

    const contexts = buildContexts(
      toShipmentEmailData(after),
      changes,
      "Customs inspection required",
      "London, UK"
    );
    expect(contexts.map((c) => c.kind)).toEqual(["status", "location", "eta"]);
  });

  it("emits timeline context when only an event message is added", () => {
    const before = {
      id: "shp_2",
      trackingNumber: "NS-2026-1002",
      status: "IN_TRANSIT",
      origin: "Singapore, SG",
      destination: "Sydney, AU",
      progress: 60
    };
    const changes = detectShipmentChanges(before, before, {}, "Cleared outbound terminal");
    expect(changes.timelineOnly).toBe(true);
    const contexts = buildContexts(
      toShipmentEmailData(before),
      changes,
      "Cleared outbound terminal"
    );
    expect(contexts).toHaveLength(1);
    expect(contexts[0]?.kind).toBe("timeline");
  });

  it("extracts both senderEmail and recipientEmail and emits updated context on detail edits", () => {
    const before = {
      id: "shp_3",
      trackingNumber: "NS-2026-1003",
      status: "IN_TRANSIT",
      origin: "Los Angeles, US",
      destination: "Frankfurt, DE",
      senderName: "Alex Sender",
      senderEmail: "sender@example.com",
      recipientName: "James Moore",
      recipientEmail: "receiver@example.com",
      progress: 50
    };
    const after = {
      ...before,
      deliveryInstructions: "Leave at reception"
    };
    const changes = detectShipmentChanges(before, after, {
      deliveryInstructions: "Leave at reception"
    });
    expect(changes.detailsChanged).toBe(true);
    const data = toShipmentEmailData(after);
    expect(data.senderEmail).toBe("sender@example.com");
    expect(data.recipientEmail).toBe("receiver@example.com");
    const contexts = buildContexts(data, changes);
    expect(contexts.map((c) => c.kind)).toEqual(["updated"]);
  });
});
