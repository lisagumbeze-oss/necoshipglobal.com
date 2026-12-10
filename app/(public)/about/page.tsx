import type { Metadata } from "next";
import Image from "next/image";
import { Card, ButtonLink } from "@/components/design-system/ui";
import { BRAND } from "@/lib/brand";
import { PublicCtaBand, PublicPage, PublicPageHeader, PublicSection } from "@/components/public/public-page";
import { Reveal } from "@/components/motion/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbSchema, buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: `About ${BRAND.shortName} — Europe & UK International Shipping`,
  description: `${BRAND.officialName} is an international shipping and logistics company operating primarily across Europe and the United Kingdom, with structured quotations, customs coordination, and shipment tracking.`,
  path: "/about"
});

export default function AboutPage() {
  return (
    <PublicPage>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" }
        ])}
      />
      <PublicSection>
        <PublicPageHeader
          eyebrow="Company"
          title={`About ${BRAND.shortName}`}
          description={`${BRAND.officialName} is an international shipping and logistics company operating primarily across Europe and the United Kingdom, while supporting international lanes worldwide through structured quotation, booking coordination, tracking and customer support.`}
          actions={
            <>
              <ButtonLink href="/quote">Get a Quote</ButtonLink>
              <ButtonLink href="/contact" variant="secondary">Contact</ButtonLink>
            </>
          }
        />
      </PublicSection>

      <PublicSection tone="white" className="pt-0 md:pt-0">
        <figure className="space-y-2">
          <div className="relative h-[240px] w-full overflow-hidden rounded-card bg-slate-100 md:h-[400px]">
            <Image
              src="/images/company/hq-exterior.jpg"
              alt={`${BRAND.officialName} facilities exterior`}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1280px) 100vw, 1280px"
            />
          </div>
          <figcaption className="ns-meta">NECO logistics facilities imagery</figcaption>
        </figure>
      </PublicSection>

      <PublicSection>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4" data-stagger="">
          {[
            {
              title: "Where we operate",
              text: "We are an international shipping company with core operations concentrated in Europe and the United Kingdom, alongside connected global trade lanes."
            },
            {
              title: "Purpose",
              text: "Help individuals and organisations move goods across Europe, the UK and international destinations with clearer process visibility."
            },
            {
              title: "Approach",
              text: "Combine practical logistics workflows with a modern customer website and role-based dashboards."
            },
            {
              title: "Commitment",
              text: "Publish only capabilities we can support. We avoid unverified awards, statistics and testimonials."
            }
          ].map((item) => (
            <Card key={item.title} className="ns-card-hover">
              <p className="ns-card-title">{item.title}</p>
              <p className="ns-body mt-2">{item.text}</p>
            </Card>
          ))}
        </div>
      </PublicSection>

      <PublicSection tone="white">
        <Reveal variant="scale-in">
          <PublicCtaBand
            title="Ready to ship with NECO?"
            description="Request a quotation or speak with our team about corporate logistics programmes."
            primaryHref="/quote"
            primaryLabel="Get a Quote"
            secondaryHref="/contact?topic=corporate"
            secondaryLabel="Contact sales"
          />
        </Reveal>
      </PublicSection>
    </PublicPage>
  );
}
