import { getDemoShipment } from "@/lib/demo/customer-fixtures";

export type TrackingEventDto = {
  description: string;
  location?: string | null;
  occurredAt: string;
  status?: string | null;
  lat?: number | null;
  lng?: number | null;
};

export type TrackingShipmentDto = {
  trackingNumber: string;
  status: string;
  serviceType?: string | null;
  carrier?: string | null;
  progress?: number | null;
  origin?: string;
  destination?: string;
  createdAt?: string | null;
  eta?: string | null;
  pickedUpAt?: string | null;
  deliveredAt?: string | null;
  currentLocation?: string | null;
  recipientToken?: string | null;
  senderName?: string | null;
  senderPhone?: string | null;
  senderEmail?: string | null;
  senderAddress?: string | null;
  recipientName?: string | null;
  deliveryInstructions?: string | null;
  weightKg?: number | null;
  lengthCm?: number | null;
  widthCm?: number | null;
  heightCm?: number | null;
  amountCents?: number | null;
  currency?: string | null;
  commodity?: string | null;
  itemName?: string | null;
  incoterms?: string | null;
  alertMessage?: string | null;
  events?: TrackingEventDto[];
  demonstration?: boolean;
};

function asIso(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** Normalize repository / Prisma shipment rows for public tracking clients. */
export function serializeTrackingShipment(shipment: Record<string, unknown>): TrackingShipmentDto {
  const originAddress = shipment.originAddress as { city?: string; country?: string } | null | undefined;
  const destinationAddress = shipment.destinationAddress as
    | { city?: string; country?: string }
    | null
    | undefined;

  const originFromAddress = [originAddress?.city, originAddress?.country].filter(Boolean).join(", ");
  const destinationFromAddress = [destinationAddress?.city, destinationAddress?.country]
    .filter(Boolean)
    .join(", ");

  const eventsRaw = Array.isArray(shipment.events) ? shipment.events : [];
  const events: TrackingEventDto[] = eventsRaw.map((event) => {
    const e = event as Record<string, unknown>;
    return {
      description: String(e.description ?? e.title ?? "Tracking event"),
      location: (e.location as string | null | undefined) ?? null,
      occurredAt: asIso(e.occurredAt ?? e.timestamp) ?? new Date(0).toISOString(),
      status: (e.status as string | null | undefined) ?? null,
      lat: typeof e.lat === "number" ? e.lat : null,
      lng: typeof e.lng === "number" ? e.lng : null
    };
  });

  const status = String(shipment.status ?? "UNKNOWN");
  const isHoldStatus = /HOLD|EXCEPTION/i.test(status);
  const holdEvent = isHoldStatus
    ? [...events].reverse().find((ev) => ev.description?.trim())
    : undefined;

  return {
    trackingNumber: String(shipment.trackingNumber ?? ""),
    status,
    serviceType: (shipment.serviceType as string | null | undefined) ?? null,
    carrier: (shipment.carrier as string | null | undefined) ?? null,
    progress: asNumber(shipment.progress),
    origin: (shipment.origin as string | undefined) ?? (originFromAddress || undefined),
    destination: (shipment.destination as string | undefined) ?? (destinationFromAddress || undefined),
    createdAt: asIso(shipment.createdAt ?? shipment.bookingDate),
    eta: asIso(shipment.eta ?? shipment.estimatedDelivery),
    pickedUpAt: asIso(shipment.pickedUpAt),
    deliveredAt: asIso(shipment.deliveredAt),
    currentLocation: (shipment.currentLocation as string | null | undefined) ?? null,
    recipientToken: (shipment.recipientToken as string | null | undefined) ?? null,
    senderName: (shipment.senderName as string | null | undefined) ?? null,
    senderPhone: (shipment.senderPhone as string | null | undefined) ?? null,
    senderEmail: (shipment.senderEmail as string | null | undefined) ?? null,
    senderAddress: (shipment.senderAddress as string | null | undefined) ?? null,
    recipientName: (shipment.recipientName as string | null | undefined) ?? null,
    deliveryInstructions: (shipment.deliveryInstructions as string | null | undefined) ?? null,
    weightKg: asNumber(shipment.weightKg),
    lengthCm: asNumber(shipment.lengthCm),
    widthCm: asNumber(shipment.widthCm),
    heightCm: asNumber(shipment.heightCm),
    amountCents: asNumber(shipment.amountCents),
    currency: (shipment.currency as string | null | undefined) ?? "USD",
    commodity: (shipment.commodity as string | null | undefined) ?? null,
    itemName: (shipment.itemName as string | null | undefined) ?? null,
    incoterms: (shipment.incoterms as string | null | undefined) ?? null,
    alertMessage:
      (shipment.alertMessage as string | null | undefined) ??
      (holdEvent?.description || null),
    events,
    demonstration: Boolean(shipment.demonstration)
  };
}

/** Labelled demo fallback for NS-DEMO-* tracking numbers when no live/memory record exists. */
export function getDemoTrackingShipment(trackingNumber: string): TrackingShipmentDto | null {
  const demo = getDemoShipment(trackingNumber);
  if (!demo) return null;
  return serializeTrackingShipment({
    trackingNumber: demo.trackingNumber,
    status: demo.status,
    origin: demo.origin,
    destination: demo.destination,
    createdAt: demo.bookingDate,
    eta: demo.estimatedDelivery,
    currentLocation: demo.currentLocation,
    recipientToken: null,
    events: demo.events.map((event) => ({
      description: event.description,
      location: event.location,
      occurredAt: event.timestamp,
      status: event.status,
      lat: event.lat ?? null,
      lng: event.lng ?? null
    })),
    demonstration: true
  });
}
