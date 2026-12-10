import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { Card, ButtonLink } from "@/components/design-system/ui";
import { PublicCtaBand, PublicPage, PublicPageHeader, PublicSection } from "@/components/public/public-page";
import { Reveal } from "@/components/motion/reveal";
import { getSolutionBySlug, SOLUTIONS } from "@/lib/solutions-data";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbSchema, buildMetadata, solutionServiceSchema } from "@/lib/seo";

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const solution = getSolutionBySlug(params.slug);
  if (!solution) return {};
  return buildMetadata({
    title: `${solution.title} — Freight Solutions`,
    description: solution.heroDescription,
    path: `/solutions/${solution.slug}`
  });
}

export default function SolutionDetailPage({ params }: { params: { slug: string } }) {
  const solution = getSolutionBySlug(params.slug);
  if (!solution) notFound();

  const related = SOLUTIONS.filter((s) => s.slug !== solution.slug).slice(0, 3);

  return (
    <PublicPage>
      <JsonLd
        data={[
          solutionServiceSchema(solution),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Solutions", path: "/solutions" },
            { name: solution.title, path: `/solutions/${solution.slug}` }
          ])
        ]}
      />
      <PublicSection>
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <PublicPageHeader
            eyebrow={solution.eyebrow}
            title={solution.heroTitle}
            description={solution.heroDescription}
            actions={
              <>
                <ButtonLink href="/contact?topic=corporate">Discuss this lane</ButtonLink>
                <ButtonLink href="/solutions" variant="secondary">All solutions</ButtonLink>
              </>
            }
          />
          <div className="relative h-64 overflow-hidden rounded-card border border-ns-border bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
            <Image src={solution.image} alt={solution.title} fill className="object-cover" />
          </div>
        </div>
      </PublicSection>

      <PublicSection tone="white">
        <Reveal>
          <div className="max-w-3xl space-y-4">
            <p className="ns-meta font-semibold uppercase tracking-[0.16em] text-brand-navy dark:text-brand-yellow">
              Overview
            </p>
            <h2 className="font-display text-2xl font-bold text-brand-navy dark:text-white">
              Why teams run {solution.title.toLowerCase()} on NecoShip
            </h2>
            {solution.overview.map((p) => (
              <p key={p.slice(0, 24)} className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {p}
              </p>
            ))}
          </div>
        </Reveal>
      </PublicSection>

      <PublicSection>
        <Reveal>
          <p className="ns-meta font-semibold uppercase tracking-[0.16em] text-brand-navy dark:text-brand-yellow">
            Capabilities
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-brand-navy dark:text-white">
            Operational tooling on this lane
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {solution.capabilities.map((cap) => (
              <Card key={cap.title} className="space-y-2">
                <h3 className="font-display text-base font-bold text-brand-navy dark:text-white">
                  {cap.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{cap.description}</p>
              </Card>
            ))}
          </div>
        </Reveal>
      </PublicSection>

      <PublicSection tone="white">
        <Reveal>
          <p className="ns-meta font-semibold uppercase tracking-[0.16em] text-brand-navy dark:text-brand-yellow">
            Outcomes & Workflow
          </p>
          <div className="mt-4 grid gap-6 md:grid-cols-3">
            {solution.outcomes.map((o) => (
              <div key={o.label} className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-yellow text-brand-navy">
                    <Check size={14} />
                  </span>
                  <h3 className="font-semibold text-brand-navy dark:text-white">{o.label}</h3>
                </div>
                <p className="pl-8 text-sm text-slate-600 dark:text-slate-300">{o.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-5 border-t border-ns-border pt-8 md:grid-cols-3 dark:border-slate-700">
            {solution.workflows.map((wf, idx) => (
              <div key={wf.title} className="space-y-1.5">
                <p className="font-mono text-xs font-bold text-brand-navy dark:text-brand-yellow">
                  {String(idx + 1).padStart(2, "0")}
                </p>
                <h3 className="font-semibold text-brand-navy dark:text-white">{wf.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{wf.description}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </PublicSection>

      <PublicSection>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-brand-navy dark:text-white">
            Explore related lanes
          </h2>
          <Link href={"/solutions" as never} className="text-sm font-semibold text-brand-navy hover:underline dark:text-brand-yellow">
            View all
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {related.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.slug}
                href={`/solutions/${item.slug}` as never}
                className="surface-card block space-y-2 p-5 transition hover:border-brand-navy dark:hover:border-brand-yellow"
              >
                <Icon size={18} className="text-brand-navy dark:text-brand-yellow" />
                <h3 className="font-semibold text-brand-navy dark:text-white">{item.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">{item.cardDescription}</p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-navy dark:text-brand-yellow">
                  Read more <ArrowRight size={13} />
                </span>
              </Link>
            );
          })}
        </div>
      </PublicSection>

      <PublicSection tone="white">
        <PublicCtaBand
          title="Ready to book this lane?"
          description="Request a confirmed quotation or speak with our commercial team."
          primaryHref="/quote"
          primaryLabel="Get a Quote"
          secondaryHref="/contact"
          secondaryLabel="Contact us"
        />
      </PublicSection>
    </PublicPage>
  );
}
