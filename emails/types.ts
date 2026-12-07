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
  senderName?: string | null;
  senderEmail?: string | null;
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

export interface QuoteEmailData {
  reference: string;
  originCountry: string;
  originCity: string;
  destinationCountry: string;
  destinationCity: string;
  shippingMethod: string;
  weightKg: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  quantity?: number;
  commodity?: string | null;
  declaredValueUsd?: number;
  contactName: string;
  contactEmail: string;
  notes?: string | null;
}

export interface PickupEmailData {
  reference: string;
  trackingNumber?: string | null;
  address: string;
  contactName: string;
  phone?: string | null;
  email: string;
  windowStart: string;
  windowEnd: string;
  notes?: string | null;
}

export type ShipmentEmailKind = "created" | "status" | "location" | "eta" | "timeline" | "updated";

export interface ShipmentEmailContext {
  shipment: ShipmentEmailData;
  kind: ShipmentEmailKind;
  previousStatus?: string;
  previousEta?: string | null;
  eventMessage?: string;
  eventLocation?: string | null;
}
