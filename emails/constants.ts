import { BRAND as SITE_BRAND } from "@/lib/brand";

export const EMAIL_BRAND = {
  name: SITE_BRAND.name,
  officialName: SITE_BRAND.officialName,
  navy: "#062853",
  navyHeader: "#062853",
  navyDark: "#041730",
  yellow: "#D4A72C",
  yellowSoft: "#F5ECC9",
  textPrimary: "#062853",
  textSecondary: "#4A5568",
  textOnDark: "#FFFFFF",
  textMutedOnDark: "#CBD5E1",
  bgLight: "#F8FAFC",
  bgCanvas: "#041730",
  surface: "#FFFFFF",
  border: "#E2E8F0",
  borderOnDark: "rgba(255, 255, 255, 0.14)",
  success: "#059669",
  warning: "#D97706",
  error: "#DC2626",
  purple: "#7C3AED",
  info: "#0369A1"
} as const;

export const FONTS = {
  display: "'Sora', 'Segoe UI', Helvetica, Arial, sans-serif",
  body: "'DM Sans', 'Segoe UI', Helvetica, Arial, sans-serif",
  mono: "'JetBrains Mono', 'SFMono-Regular', Consolas, monospace"
} as const;

export const CONTACT = {
  email: SITE_BRAND.supportEmail,
  mailtoHref: `mailto:${SITE_BRAND.supportEmail}`,
  website: SITE_BRAND.websiteHost
} as const;

export const HUB_COUNTRIES = "UK · Germany · Netherlands · France · USA · UAE · Singapore";

export function appUrl(path = ""): string {
  const base = (process.env.NEXTAUTH_URL || SITE_BRAND.websiteUrl).replace(/\/$/, "");
  if (!path) return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function trackUrl(trackingNumber: string): string {
  return appUrl(`/tracking?q=${encodeURIComponent(trackingNumber)}`);
}

export function adminShipmentUrl(trackingNumber: string): string {
  return appUrl(`/admin/shipments/${encodeURIComponent(trackingNumber)}`);
}

export type EmailStatus =
  | "DRAFT"
  | "QUOTED"
  | "BOOKED"
  | "LABEL_CREATED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "CUSTOMS_HOLD"
  | "ON_HOLD"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "EXCEPTION"
  | "CANCELLED"
  | "RETURNED";

export type EmailTone = "default" | "success" | "warning" | "danger" | "customs";
export type EmailAudience = "customer" | "admin";

export const TONE_ACCENT: Record<EmailTone, string> = {
  default: EMAIL_BRAND.yellow,
  success: EMAIL_BRAND.success,
  warning: EMAIL_BRAND.warning,
  danger: EMAIL_BRAND.error,
  customs: EMAIL_BRAND.purple
};

export function toneForStatus(status: string): EmailTone {
  const s = status.toUpperCase();
  if (s === "DELIVERED") return "success";
  if (s === "EXCEPTION" || s === "CANCELLED") return "danger";
  if (s === "CUSTOMS_HOLD") return "customs";
  if (s === "ON_HOLD" || s === "BOOKED" || s === "DRAFT") return "warning";
  return "default";
}

export function formatStatusLabel(status: string): string {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function copyForStatus(
  audience: EmailAudience,
  status: string
): { headline: string; body: string } {
  const normalized = status.toUpperCase();
  if (audience === "admin") {
    switch (normalized) {
      case "DELIVERED":
        return {
          headline: "Shipment delivered",
          body: "Delivery is complete. Review proof of delivery and close any open operational tasks."
        };
      case "EXCEPTION":
        return {
          headline: "Exception — action required",
          body: "An exception was logged on this shipment. Review the latest event and escalate with the carrier."
        };
      case "CUSTOMS_HOLD":
      case "ON_HOLD":
        return {
          headline: `Shipment is on ${normalized === "CUSTOMS_HOLD" ? "customs hold" : "hold"}`,
          body: "Transit is paused. Verify documentation/hold reason and keep the customer updated."
        };
      case "IN_TRANSIT":
      case "OUT_FOR_DELIVERY":
        return {
          headline: `Shipment is ${formatStatusLabel(normalized).toLowerCase()}`,
          body: "Freight is actively moving along the booked route."
        };
      default:
        return {
          headline: `Status updated to ${formatStatusLabel(normalized)}`,
          body: "Review the route, recipient notifications, and latest tracking milestones in admin."
        };
    }
  }

  switch (normalized) {
    case "DELIVERED":
      return {
        headline: "Delivered. Thank you for shipping with us.",
        body: "This shipment has reached its destination. Keep your tracking number for your records."
      };
    case "EXCEPTION":
      return {
        headline: "This shipment needs attention",
        body: "An exception has been logged. Our operations team is reviewing it and will follow up shortly."
      };
    case "CUSTOMS_HOLD":
      return {
        headline: "Customs clearance is underway",
        body: "Your shipment is undergoing customs review. We will notify you as soon as clearance completes."
      };
    case "ON_HOLD":
      return {
        headline: "Your shipment is currently on hold",
        body: "Movement is temporarily paused. We will update you as soon as transit resumes."
      };
    case "OUT_FOR_DELIVERY":
      return {
        headline: "Your shipment is out for delivery",
        body: "A courier is on the final leg to the destination address."
      };
    case "IN_TRANSIT":
      return {
        headline: "Your freight is in transit",
        body: "Open your live tracking link below for map position, progress, and every checkpoint."
      };
    default:
      return {
        headline: `Your shipment is ${formatStatusLabel(normalized).toLowerCase()}`,
        body: "Live tracking is available anytime using the link below."
      };
  }
}
