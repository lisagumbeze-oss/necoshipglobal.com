import {
  Factory,
  Pill,
  Plane,
  Ship,
  ShoppingBag,
  Truck,
  type LucideIcon
} from "lucide-react";

export interface SolutionCapability {
  title: string;
  description: string;
}

export interface SolutionPage {
  slug: string;
  title: string;
  eyebrow: string;
  cardDescription: string;
  heroTitle: string;
  heroDescription: string;
  image: string;
  icon: LucideIcon;
  overview: string[];
  capabilities: SolutionCapability[];
  outcomes: Array<{ label: string; detail: string }>;
  workflows: Array<{ title: string; description: string }>;
}

export const SOLUTIONS: SolutionPage[] = [
  {
    slug: "ocean-freight",
    title: "Ocean freight",
    eyebrow: "OCEAN FREIGHT",
    cardDescription: "Vessel schedules, port events, and container milestones in one timeline.",
    heroTitle: "Container visibility from gate-in to discharge.",
    heroDescription:
      "Unify vessel schedules, port events, and container milestones so planners act on one trusted ocean timeline.",
    image: "/images/services/ocean-freight.svg",
    icon: Ship,
    overview: [
      "Ocean freight spans fragmented carrier notices, terminal updates, and spreadsheet ETAs. NecoShip collapses that noise into a single shipment timeline your ops team trusts.",
      "From booking confirmation through vessel departure, transshipment, and final discharge, every milestone lands in one place with early exception alerts."
    ],
    capabilities: [
      {
        title: "Vessel & sailing sync",
        description: "Track booked sailings, rollovers, and terminal schedules against live plans."
      },
      {
        title: "Port & terminal events",
        description: "Gate-in, loaded, departed, and discharged events normalized across carriers."
      },
      {
        title: "Container milestone timeline",
        description: "Share chronological container tracking with customers via public track links."
      },
      {
        title: "Dwell & customs alerts",
        description: "Surface customs holds and terminal delays before demurrage charges accrue."
      }
    ],
    outcomes: [
      { label: "Fewer portal hops", detail: "One timeline instead of carrier-by-carrier checks" },
      { label: "Earlier exceptions", detail: "Act before demurrage and SLA slips" },
      { label: "Clearer ETAs", detail: "Share confident ocean ETAs with buyers and teams" }
    ],
    workflows: [
      {
        title: "Book or import lanes",
        description: "Create ocean bookings once while keeping existing carrier contracts."
      },
      {
        title: "Monitor sailings & ports",
        description: "Watch vessel progress and terminal checkpoints from one control tower."
      },
      {
        title: "Notify stakeholders",
        description: "Dispatch automated React Email status alerts and live tracking links."
      }
    ]
  },
  {
    slug: "air-cargo",
    title: "Air cargo",
    eyebrow: "AIR CARGO",
    cardDescription: "AWB status, hub handoffs, and ETA confidence for time-critical freight.",
    heroTitle: "AWB status and hub handoffs you can trust.",
    heroDescription:
      "Give time-critical freight full visibility — airway bill milestones, hub transfers, and live ETA confidence.",
    image: "/images/services/air-freight.svg",
    icon: Plane,
    overview: [
      "Air cargo moves fast, yet shipment updates often lag across airlines and handling agents. NecoShip keeps AWB milestones and recovery paths visible in real time.",
      "Protect express parcels, medical diagnostics, and high-value industrial components with automated milestone tracking."
    ],
    capabilities: [
      {
        title: "AWB milestone tracking",
        description: "Booked, received, departed, arrived, and delivered events unified in one timeline."
      },
      {
        title: "Hub handoff visibility",
        description: "Track origin, gateway, and destination hub transfers before bottlenecks grow."
      },
      {
        title: "ETA confidence signals",
        description: "Highlight schedule variance early so customer teams reset expectations cleanly."
      },
      {
        title: "Priority exception queue",
        description: "Triage delayed or customs-held air shipments before commitments slip."
      }
    ],
    outcomes: [
      { label: "Faster recovery", detail: "Catch missed hub connections while rerouting is possible" },
      { label: "Proactive support", detail: "Notify recipients automatically when schedules shift" },
      { label: "Unified AWB view", detail: "Express and deferred air freight under one console" }
    ],
    workflows: [
      { title: "Generate AWB & label", description: "Issue shipping labels and commercial docs in seconds." },
      { title: "Track hub scans", description: "Follow flight departures and customs clearance milestones." },
      { title: "Confirm delivery", description: "Capture proof of delivery and close orders automatically." }
    ]
  },
  {
    slug: "road-last-mile",
    title: "Road & last-mile",
    eyebrow: "ROAD & LAST-MILE",
    cardDescription: "Road-snapped routing, dispatch visibility, and proof of delivery.",
    heroTitle: "Dispatch clarity from linehaul to final doorstep.",
    heroDescription:
      "Follow OSRM road-snapped routes, driver dispatches, and recipient delivery confirmations in real time.",
    image: "/images/services/ground-shipping.svg",
    icon: Truck,
    overview: [
      "Regional linehaul and last-mile delivery determine customer satisfaction. NecoShip pairs live dispatch boards with road-snapped route tracking.",
      "Recipients can manage delivery instructions and track approaching stops via secure recipient links."
    ],
    capabilities: [
      {
        title: "Road-snapped route geometry",
        description: "OSRM driving routes with estimated transit duration and distance."
      },
      {
        title: "Recipient portal actions",
        description: "Let receivers update delivery instructions or reschedule windows safely."
      },
      {
        title: "Proof of delivery capture",
        description: "Store signed delivery records and timestamps directly on the shipment."
      },
      {
        title: "Exception escalation",
        description: "Flag address issues or failed delivery attempts immediately."
      }
    ],
    outcomes: [
      { label: "Higher first-attempt success", detail: "Recipients confirm access instructions ahead of arrival" },
      { label: "Accurate drive ETAs", detail: "Road-snapped estimates replace straight-line guesses" },
      { label: "Instant POD archive", detail: "Audit-ready delivery proof in one click" }
    ],
    workflows: [
      { title: "Assign to dispatch", description: "Route pickups and linehaul legs to fleet drivers." },
      { title: "Track road leg", description: "Watch live checkpoints and drive-time ETAs on MapLibre." },
      { title: "Capture POD", description: "Log delivery confirmation and email the sender automatically." }
    ]
  },
  {
    slug: "ecommerce-fulfillment",
    title: "E-commerce & fulfillment",
    eyebrow: "E-COMMERCE",
    cardDescription: "Branded tracking links, automated status emails, and high-volume dispatch.",
    heroTitle: "Post-purchase visibility that builds buyer trust.",
    heroDescription:
      "Cut 'where is my order' tickets with branded tracking pages and automated milestone emails.",
    image: "/images/highlights/warehouse-ops.svg",
    icon: ShoppingBag,
    overview: [
      "Modern online brands lose repeat revenue when post-purchase communication goes dark. NecoShip delivers clean, live tracking pages for every parcel.",
      "Combine warehouse inventory pick-waves with automated customer notifications at every milestone."
    ],
    capabilities: [
      {
        title: "Branded public tracking",
        description: "Self-serve tracking lookup with multi-number search and live route map."
      },
      {
        title: "Transactional email alerts",
        description: "React Email notifications for booking, transit, hold, and delivery events."
      },
      {
        title: "Returns & reverse logistics",
        description: "Generate return shipments linked directly to original bookings."
      },
      {
        title: "Warehouse pick-wave sync",
        description: "Tie bin inventory and outbound dispatch directly to carrier labels."
      }
    ],
    outcomes: [
      { label: "Fewer WISMO tickets", detail: "Buyers self-serve live progress and ETAs" },
      { label: "Consistent branding", detail: "Every email and map matches your design system" },
      { label: "Faster returns", detail: "One-click reverse shipment creation" }
    ],
    workflows: [
      { title: "Fulfill from warehouse", description: "Pick, pack, and print ZPL/PDF labels in bulk." },
      { title: "Ship & notify", description: "Send tracking links to customers automatically." },
      { title: "Handle returns", description: "Issue return labels and inspect inbound stock." }
    ]
  },
  {
    slug: "cold-chain-pharma",
    title: "Cold chain & compliance",
    eyebrow: "COMPLIANCE & PHARMA",
    cardDescription: "Customs brokerage readiness, documentation audit trails, and priority handling.",
    heroTitle: "Zero-gap compliance for sensitive cargo.",
    heroDescription:
      "Keep commercial invoices, HS codes, sanctions screening, and customs clearance aligned with every movement.",
    image: "/images/services/customs-brokerage.svg",
    icon: Pill,
    overview: [
      "Healthcare, biotech, and regulated shipments cannot afford paperwork holds. NecoShip keeps customs checklists and commercial invoices attached to the shipment record.",
      "When a hold occurs, blinking map callouts and instant escalation emails alert operations immediately."
    ],
    capabilities: [
      {
        title: "Automated commercial invoices",
        description: "Generate customs-ready documents for international lanes automatically."
      },
      {
        title: "Sanctions & party screening",
        description: "Screen consignees and origin/destination parties before dispatch."
      },
      {
        title: "Hold visibility alerts",
        description: "Dedicated Customs Hold / On Hold map callouts and notification triggers."
      },
      {
        title: "Immutable audit trail",
        description: "Track every status edit, document upload, and clearance sign-off."
      }
    ],
    outcomes: [
      { label: "Fewer customs delays", detail: "Verify checklists prior to international departure" },
      { label: "Rapid hold resolution", detail: "Ops sees exact hold reason on the live map" },
      { label: "Audit readiness", detail: "Full compliance log retained per shipment" }
    ],
    workflows: [
      { title: "Screen & document", description: "Validate HS codes, incoterms, and party compliance." },
      { title: "Clear customs", description: "Monitor broker notes and document checklists." },
      { title: "Complete delivery", description: "Verify signature-required handoff at destination." }
    ]
  },
  {
    slug: "industrial-manufacturing",
    title: "Industrial & enterprise",
    eyebrow: "ENTERPRISE",
    cardDescription: "Multi-lane contracts, negotiated rate cards, and cost-center reporting.",
    heroTitle: "Control tower governance for global supply chains.",
    heroDescription:
      "Coordinate corporate organizations, cost centers, negotiated rate cards, and multi-modal freight in one console.",
    image: "/images/highlights/control-tower.svg",
    icon: Factory,
    overview: [
      "Enterprise shippers need strict cost allocation, negotiated rate enforcement, and cross-regional visibility across air, ocean, and ground.",
      "NecoShip brings corporate rate cards, invoicing, and live operations together under role-based access control."
    ],
    capabilities: [
      {
        title: "Negotiated rate cards & rules",
        description: "Apply corporate lane contracts and automated routing/pricing rules."
      },
      {
        title: "Cost center attribution",
        description: "Tag every shipment to business units and export AR/spend analytics."
      },
      {
        title: "3D & map network views",
        description: "Inspect global trade lanes on the 3D globe or MapLibre control tower."
      },
      {
        title: "Granular RBAC permissions",
        description: "Separate ops, finance, customs, and support responsibilities cleanly."
      }
    ],
    outcomes: [
      { label: "Controlled freight spend", detail: "Enforce rate approvals and carrier rules" },
      { label: "Cross-team alignment", detail: "Finance, ops, and customs share one source of truth" },
      { label: "Developer API ready", detail: "Automate bookings via API keys and webhooks" }
    ],
    workflows: [
      { title: "Configure rate cards", description: "Set contracted lane pricing and surcharge rules." },
      { title: "Execute & monitor", description: "Book shipments and track exceptions across hubs." },
      { title: "Reconcile finance", description: "Audit carrier invoices against quoted charges." }
    ]
  }
];

export function getSolutionBySlug(slug: string): SolutionPage | undefined {
  return SOLUTIONS.find((s) => s.slug === slug);
}
