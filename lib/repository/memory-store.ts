export type MemoryUser = {
  id: string;
  email: string;
  emailVerifiedAt: string | null;
  passwordHash: string | null;
  name: string | null;
  phone: string | null;
  country: string | null;
  role: "CUSTOMER" | "ADMIN" | "OPS_MANAGER" | "SUPPORT_AGENT" | "FINANCE" | "CUSTOMS_OFFICER" | "READ_ONLY" | "DRIVER";
  accountType: "INDIVIDUAL" | "BUSINESS" | "ENTERPRISE";
  twoFactorEnabled: boolean;
  twoFactorSecret: string | null;
  backupCodes: string[];
  companyName: string | null;
  ein: string | null;
  duns: string | null;
  creditLimitCents: number | null;
  walletBalanceCents: number;
  autoPayEnabled: boolean;
  preferredUnits: string;
  stripeCustomerId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MemoryShipment = {
  id: string;
  trackingNumber: string;
  userId: string | null;
  organizationId: string | null;
  status: string;
  serviceType: string;
  carrier: string | null;
  carrierShipmentId: string | null;
  origin: string;
  destination: string;
  senderName?: string | null;
  senderPhone?: string | null;
  senderEmail?: string | null;
  senderAddress?: string | null;
  recipientName: string | null;
  recipientPhone: string | null;
  recipientEmail: string | null;
  deliveryInstructions: string | null;
  weightKg: number | null;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
  declaredValueCents: number | null;
  commodity: string | null;
  itemName?: string | null;
  currentLocation?: string | null;
  progress?: number;
  hsCode: string | null;
  incoterms: string | null;
  insuranceCents: number | null;
  amountCents: number | null;
  currency: string;
  promoCode: string | null;
  labelUrl: string | null;
  labelZpl: string | null;
  eta: string | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  recipientToken: string | null;
  isReturn: boolean;
  parentShipmentId: string | null;
  carbonKg: number | null;
  hazmat: boolean;
  batteries: boolean;
  liquids: boolean;
  signatureRequired: boolean;
  costCenterCode: string | null;
  guestEmail?: string | null;
  quoteId?: string | null;
  labelProvider?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MemoryTrackingEvent = {
  id: string;
  shipmentId: string;
  status: string | null;
  code: string | null;
  description: string;
  location: string | null;
  lat: number | null;
  lng: number | null;
  occurredAt: string;
};

export type MemoryAddress = {
  id: string;
  userId: string;
  name: string;
  company?: string;
  phone?: string;
  email?: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

export type MemoryInvoice = {
  id: string;
  number: string;
  userId: string;
  status: string;
  amountCents: number;
  currency: string;
  dueAt: string | null;
  paidAt: string | null;
  createdAt: string;
};

export type MemoryTicket = {
  id: string;
  number: string;
  userId: string;
  assigneeId: string | null;
  shipmentId: string | null;
  subject: string;
  status: string;
  priority: number;
  createdAt: string;
  updatedAt: string;
  messages: Array<{ id: string; authorId: string | null; body: string; isInternal: boolean; createdAt: string }>;
};

export type MemoryNotification = {
  id: string;
  userId: string;
  category: string;
  title: string;
  message: string;
  href?: string;
  read: boolean;
  createdAt: string;
};

export type MemoryDocument = {
  id: string;
  userId: string | null;
  shipmentId: string | null;
  type: string;
  filename: string;
  url: string;
  createdAt: string;
};

export type MemoryClaim = {
  id: string;
  number: string;
  shipmentId: string;
  userId: string;
  type: string;
  description: string;
  amountCents: number | null;
  status: string;
  createdAt: string;
  updatedAt?: string;
};

export type MemoryProofOfDelivery = {
  id: string;
  shipmentId: string;
  signedBy: string | null;
  signatureUrl: string | null;
  photoUrl: string | null;
  notes: string | null;
  capturedAt: string;
};

export type MemoryOrg = {
  id: string;
  name: string;
  accountType: string;
  creditLimitCents: number | null;
  members: Array<{ userId: string; role: string }>;
  costCenters: Array<{ id: string; code: string; name: string }>;
};

type MemoryStore = {
  users: MemoryUser[];
  verificationTokens: Array<{ identifier: string; token: string; type: string; expires: string; userId?: string }>;
  shipments: MemoryShipment[];
  events: MemoryTrackingEvent[];
  addresses: MemoryAddress[];
  invoices: MemoryInvoice[];
  tickets: MemoryTicket[];
  notifications: MemoryNotification[];
  documents: MemoryDocument[];
  claims: MemoryClaim[];
  proofOfDeliveries: MemoryProofOfDelivery[];
  quotes: Array<Record<string, unknown>>;
  apiKeys: Array<{ id: string; userId: string; name: string; keyHash: string; prefix: string; createdAt: string; lastUsedAt: string | null; revokedAt: string | null }>;
  webhookEndpoints: Array<{ id: string; userId: string; url: string; secret: string; events: string[]; active: boolean }>;
  organizations: MemoryOrg[];
  customers: Array<Record<string, unknown>>;
  exceptions: Array<Record<string, unknown>>;
  pickups: Array<Record<string, unknown>>;
  customs: Array<Record<string, unknown>>;
  drivers: Array<Record<string, unknown>>;
  rateCards: Array<Record<string, unknown>>;
  promos: Array<Record<string, unknown>>;
  refunds: Array<Record<string, unknown>>;
  warehouseLocations: Array<Record<string, unknown>>;
  warehouseMovements: Array<Record<string, unknown>>;
  carriers: Array<Record<string, unknown>>;
  carrierInvoices: Array<Record<string, unknown>>;
  blogPosts: Array<Record<string, unknown>>;
  auditLogs: Array<Record<string, unknown>>;
  systemLogs: Array<Record<string, unknown>>;
  templates: Array<Record<string, unknown>>;
  complianceRequests: Array<Record<string, unknown>>;
  notificationPrefs: Array<{ userId: string; eventType: string; email: boolean; sms: boolean; push: boolean }>;
  staff?: Array<Record<string, unknown>>;
  staffRoles?: Array<Record<string, unknown>>;
  staffActivity?: Array<Record<string, unknown>>;
  liveOps?: Array<Record<string, unknown>>;
  apiUsage?: Array<{ day: string; calls: number }>;
  spendSeries?: Array<{ month: string; spendUsd: number }>;
  apiLogs?: Array<Record<string, unknown>>;
  webhookLogs?: Array<Record<string, unknown>>;
  accountSettings?: Record<string, Record<string, unknown>>;
  wallets?: Record<string, number>;
  recurringSchedules: Array<Record<string, unknown>>;
  deliveryAppointments: Array<Record<string, unknown>>;
  pickWaves: Array<Record<string, unknown>>;
  rateRules: Array<Record<string, unknown>>;
  manifests: Array<Record<string, unknown>>;
  labelProfiles: Array<Record<string, unknown>>;
  screeningHits: Array<Record<string, unknown>>;
  contactMessages: Array<{
    id: string;
    name: string;
    email: string;
    company: string | null;
    issueType: string | null;
    trackingNumber: string | null;
    message: string;
    createdAt: string;
  }>;
};

const globalStore = globalThis as unknown as { __necoshipStore?: MemoryStore };

function seedStore(): MemoryStore {
  const now = new Date().toISOString();
  return {
    users: [],
    verificationTokens: [],
    shipments: [],
    events: [],
    addresses: [],
    invoices: [],
    notifications: [],
    documents: [],
    claims: [],
    proofOfDeliveries: [],
    quotes: [],
    apiKeys: [],
    webhookEndpoints: [],
    organizations: [],
    customers: [],
    recurringSchedules: [],
    deliveryAppointments: [],
    pickWaves: [],
    rateRules: [],
    manifests: [],
    labelProfiles: [],
    screeningHits: [],
    contactMessages: [],
    exceptions: [],
    pickups: [],
    customs: [],
    drivers: [],
    rateCards: [],
    promos: [],
    refunds: [],
    warehouseLocations: [],
    warehouseMovements: [],
    carriers: [],
    carrierInvoices: [],
    blogPosts: [],
    auditLogs: [],
    systemLogs: [],
    templates: [],
    complianceRequests: [],
    tickets: [],
    notificationPrefs: []
  };
}

export const memoryStore: MemoryStore = globalStore.__necoshipStore ?? seedStore();
if (!globalStore.__necoshipStore) {
  globalStore.__necoshipStore = memoryStore;
}
