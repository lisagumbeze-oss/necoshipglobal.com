import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Card, ButtonLink } from "@/components/design-system/ui";
import { BRAND } from "@/lib/brand";
import { PUBLIC_SERVICES } from "@/lib/public-content";
import { PublicCtaBand, PublicPage, PublicPageHeader, PublicSection } from "@/components/public/public-page";
import { Reveal } from "@/components/motion/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbSchema, buildMetadata, serviceCatalogSchema } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "International Shipping & Freight Services (Europe & UK)",
  description:
    "Explore NecoShip Global air freight, ocean freight, European and UK road haulage, last-mile delivery, freight forwarding, warehousing, customs coordination, and corporate logistics.",
  path: "/services"
});

export default function ServicesPage() {
  return (
    <PublicPage>
      <JsonLd
        data={[
          serviceCatalogSchema(),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" }
          ])
        ]}
      />
      <PublicSection>
        <PublicPageHeader
          eyebrow="Capabilities"
          title="Services"
          description={`${BRAND.name} is an international shipping company operating primarily across Europe and the United Kingdom, providing multi-mode logistics services for individuals and corporate customers across European, UK, and international lanes. Transit times and commercial rates are confirmed during quotation for each lane and cargo profile.`}
          actions={
            <>
              <ButtonLink href="/quote">Get a Quote</ButtonLink>
              <ButtonLink href="/solutions" variant="secondary">Explore solutions</ButtonLink>
              <ButtonLink href="/contact?topic=corporate" variant="secondary">Contact sales</ButtonLink>
            </>
          }
        />
      </PublicSection>

      <PublicSection tone="white" className="pt-0 md:pt-0">
        <div className="grid gap-4 lg:grid-cols-2" data-stagger="">
          {PUBLIC_SERVICES.map(({ id, icon: Icon, label, description, image, imageClassName }) => (
            <Card key={id} id={id} className="group ns-card-hover scroll-mt-28 overflow-hidden p-0">
              <div className="grid md:grid-cols-[0.9fr_1.1fr]">
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 md:aspect-auto md:min-h-[190px]">
                  <Image
                    src={image}
                    alt=""
                    fill
                    className={`ns-img-zoom object-cover ${imageClassName ?? "object-center"}`}
                    sizes="(max-width: 768px) 100vw, 40vw"
                  />
                </div>
                <div className="space-y-3 p-5">
                  <div className="inline-flex rounded-input bg-brand-yellow/25 p-2 text-brand-navy">
                    <Icon size={18} aria-hidden />
                  </div>
                  <h2 className="font-display text-xl font-bold text-brand-navy">{label}</h2>
                  <p className="text-sm text-slate-600">{description}</p>
                  <Link href="/quote" className="inline-block text-sm font-semibold text-brand-navy hover:underline">
                    Request a quotation
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </PublicSection>

      <PublicSection>
        <Reveal variant="scale-in">
          <PublicCtaBand
            title="Need a tailored programme?"
            description="Corporate logistics, negotiated rates and multi-lane contracts are arranged through our commercial team."
            primaryHref="/contact?topic=corporate"
            primaryLabel="Contact sales"
            secondaryHref="/quote"
            secondaryLabel="Get a Quote"
          />
        </Reveal>
      </PublicSection>
    </PublicPage>
  );
}
