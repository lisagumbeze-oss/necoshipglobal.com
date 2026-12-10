import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, ButtonLink } from "@/components/design-system/ui";
import { PublicCtaBand, PublicPage, PublicPageHeader, PublicSection } from "@/components/public/public-page";
import { Reveal } from "@/components/motion/reveal";
import { SOLUTIONS } from "@/lib/solutions-data";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbSchema, buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Freight & Industry Logistics Solutions",
  description:
    "Purpose-built air cargo, ocean freight, road last-mile, customs brokerage, and industry logistics solutions across Europe, the UK, and international lanes.",
  path: "/solutions"
});

export default function SolutionsPage() {
  return (
    <PublicPage>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Solutions", path: "/solutions" }
        ])}
      />
      <PublicSection>
        <PublicPageHeader
          eyebrow="Solutions"
          title="Freight & Industry Solutions"
          description="Purpose-built workflows by transport mode and industry vertical — backed by live tracking, customs compliance, and automated notifications."
          actions={
            <>
              <ButtonLink href="/quote">Get a Quote</ButtonLink>
              <ButtonLink href="/coverage" variant="secondary">Network coverage</ButtonLink>
            </>
          }
        />
      </PublicSection>

      <PublicSection tone="white" className="pt-0 md:pt-0">
        <Reveal>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {SOLUTIONS.map((sol) => {
              const Icon = sol.icon;
              return (
                <Card key={sol.slug} className="flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="inline-flex rounded-input bg-brand-yellow/25 p-2.5 text-brand-navy dark:text-brand-yellow">
                      <Icon size={20} aria-hidden />
                    </div>
                    <h2 className="font-display text-xl font-bold text-brand-navy dark:text-white">
                      {sol.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {sol.cardDescription}
                    </p>
                  </div>
                  <Link
                    href={`/solutions/${sol.slug}` as never}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-navy hover:underline dark:text-brand-yellow"
                  >
                    Explore solution <ArrowRight size={15} />
                  </Link>
                </Card>
              );
            })}
          </div>
        </Reveal>
      </PublicSection>

      <PublicSection>
        <PublicCtaBand
          title="Need a multi-lane shipping programme?"
          description="Connect your lanes with negotiated rate cards, API keys, and dedicated operational oversight."
          primaryHref="/contact?topic=corporate"
          primaryLabel="Contact sales"
          secondaryHref="/quote"
          secondaryLabel="Get a Quote"
        />
      </PublicSection>
    </PublicPage>
  );
}
