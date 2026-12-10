import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Globe, Network, Plane, ShieldCheck, Ship, Train, Truck } from "lucide-react";
import { Card, ButtonLink } from "@/components/design-system/ui";
import { PublicCtaBand, PublicPage, PublicPageHeader, PublicSection } from "@/components/public/public-page";
import { BranchLocations } from "@/components/public/branch-locations";
import { Reveal } from "@/components/motion/reveal";
import { CountUp } from "@/components/motion/count-up";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbSchema, buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Network Coverage — Europe, UK & International Trade Lanes",
  description:
    "NecoShip Global operates primarily across Europe and the United Kingdom with connected air, ocean, rail, and road gateways supporting international shipments worldwide.",
  path: "/coverage"
});

const MODES = [
  {
    icon: Plane,
    label: "Air",
    count: "340+",
    unit: "Airports",
    description: "Gateway and hub connectivity for time-critical freight — AWB events and handoffs under one timeline.",
    href: "/solutions/air-cargo"
  },
  {
    icon: Ship,
    label: "Ocean",
    count: "850+",
    unit: "Ports",
    description: "Major trade lanes and terminals covered with vessel schedules, port events, and container milestones.",
    href: "/solutions/ocean-freight"
  },
  {
    icon: Train,
    label: "Rail",
    count: "120+",
    unit: "Terminals",
    description: "Intermodal corridors bridging ocean arrivals and inland distribution without visibility gaps.",
    href: "/solutions"
  },
  {
    icon: Truck,
    label: "Road",
    count: "15K+",
    unit: "Carriers",
    description: "Linehaul and last-mile partners with road-snapped route geometry, exceptions, and POD.",
    href: "/solutions/road-last-mile"
  }
] as const;

const PILLARS = [
  {
    icon: Globe,
    title: "Europe & UK core, global reach",
    description: "Primary operations concentrated across Europe and the United Kingdom, with international lanes connecting North America, Middle East, Asia-Pacific, and Oceania."
  },
  {
    icon: Network,
    title: "All modes, one tower",
    description: "Air, ocean, rail, and road share one shipment record so handoffs never drop out of sight."
  },
  {
    icon: ShieldCheck,
    title: "Compliance built in",
    description: "Sanctions screening, commercial invoices, and audit trails travel with every booking."
  },
  {
    icon: Clock,
    title: "Live ETA confidence",
    description: "Customers and ops share the same real-time milestones, maps, and hold alerts."
  }
] as const;

export default function CoveragePage() {
  return (
    <PublicPage>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Network Coverage", path: "/coverage" }
        ])}
      />
      <PublicSection>
        <PublicPageHeader
          eyebrow="Coverage"
          title="International shipping, anchored in Europe and the UK."
          description="We are an international shipping company operating primarily across Europe and the United Kingdom, with connected air, ocean, rail, and road gateways supporting global trade lanes."
          actions={
            <>
              <ButtonLink href="/locations">Explore gateway map</ButtonLink>
              <ButtonLink href="/tracking" variant="secondary">Track a shipment</ButtonLink>
            </>
          }
        />
      </PublicSection>

      <PublicSection tone="white" className="pt-0 md:pt-0">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-stagger="">
          {MODES.map((m) => {
            const Icon = m.icon;
            return (
              <Link key={m.label} href={m.href as never} className="surface-card ns-card-hover block space-y-3 p-5 hover:border-brand-navy dark:hover:border-brand-yellow">
                <div className="inline-flex rounded-input bg-brand-yellow/25 p-2 text-brand-navy dark:text-brand-yellow">
                  <Icon size={20} aria-hidden />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-brand-navy dark:text-white">
                    <CountUp value={m.count} />{" "}
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {m.unit}
                    </span>
                  </p>
                  <p className="font-semibold text-brand-navy dark:text-slate-100">{m.label}</p>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {m.description}
                </p>
              </Link>
            );
          })}
        </div>
      </PublicSection>

      <PublicSection>
        <Reveal>
          <div className="mb-6">
            <p className="ns-meta font-semibold uppercase tracking-[0.16em] text-brand-navy dark:text-brand-yellow">
              Regional branches
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-brand-navy dark:text-white">
              Europe &amp; UK core hubs and international gateways
            </h2>
          </div>
          <BranchLocations variant="grid" />
        </Reveal>
      </PublicSection>

      <PublicSection tone="white">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-stagger="">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <Card key={p.title} className="ns-card-hover space-y-2">
                <Icon size={18} className="text-brand-navy dark:text-brand-yellow" />
                <h3 className="font-semibold text-brand-navy dark:text-white">{p.title}</h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {p.description}
                </p>
              </Card>
            );
          })}
        </div>
      </PublicSection>

      <PublicSection>
        <PublicCtaBand
          title="Launch a new trade lane"
          description="Check transit estimates or contact our regional operations teams."
          primaryHref="/quote"
          primaryLabel="Get a Quote"
          secondaryHref="/contact"
          secondaryLabel="Talk to a branch"
        />
      </PublicSection>
    </PublicPage>
  );
}
