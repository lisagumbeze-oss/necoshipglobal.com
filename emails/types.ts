export interface ShipmentEmailData {
  id: string;
  trackingNumber: string;
  status: string;
  origin: string;
  destination: string;
  carrier: string;
  serviceType: string;
  eta: string | null;
  progress: number;
  recipientName: string | null;
  recipientEmail: string | null;
  itemName: string | null;
  currentLocation: string | null;
}

export interface ContactEmailData {
  name: string;
  email: string;
  company: string | null;
  issueType?: string | null;
  trackingNumber?: string | null;
  message: string;
}

export type ShipmentEmailKind = "created" | "status" | "location" | "eta" | "timeline";

export interface ShipmentEmailContext {
  shipment: ShipmentEmailData;
  kind: ShipmentEmailKind;
  previousStatus?: string;
  previousEta?: string | null;
  eventMessage?: string;
  eventLocation?: string | null;
}
