import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { ButtonLink } from "@/components/design-system/ui";
import { PublicPage, PublicPageHeader, PublicSection } from "@/components/public/public-page";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbSchema, buildMetadata, faqPageSchema } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Shipping FAQ — Europe, UK & International Logistics",
  description:
    "Answers to common questions about NecoShip Global operating regions in Europe and the UK, quotations, shipment tracking, prohibited items, and corporate freight accounts.",
  path: "/faq"
});

const faqs = [
  {
    q: "Where does NECO operate?",
    a: "NecoShip Global is an international shipping company that primarily operates across Europe and the United Kingdom, while also coordinating international shipments to and from global destinations via air, ocean and road."
  },
  {
    q: "How do I request a quotation?",
    a: "Use Get a Quote to submit origin, destination, shipping method and cargo details. NECO provides a confirmed quotation — the public form does not invent final shipping charges."
  },
  {
    q: "How do I track a shipment?",
    a: "Open the Tracking page and enter your tracking number. Status, locations and timeline events appear when records are available."
  },
  {
    q: "Can recipients get delivery updates?",
    a: "When a recipient portal link is issued with a booking, recipients can view delivery details through that secure link."
  },
  {
    q: "What items are prohibited?",
    a: "Illegal goods, undeclared weapons and unapproved dangerous goods are not accepted. See the Prohibited Items page for guidance."
  },
  {
    q: "How do corporate rates work?",
    a: "Negotiated rates and commercial contracts are arranged through Contact Sales. We do not publish unverified subscription pricing on the marketing site."
  },
  {
    q: "How do I contact support?",
    a: "Use the Contact or Customer Support pages, or email support@necoshipglobal.com with your tracking or quotation reference."
  }
];

export default function FaqPage() {
  return (
    <PublicPage>
      <JsonLd
        data={[
          faqPageSchema(faqs),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "FAQ", path: "/faq" }
          ])
        ]}
      />
      <PublicSection>
        <PublicPageHeader
          eyebrow="Help"
          title="FAQ"
          description="Answers to common quotation, tracking, documentation and support questions."
          actions={
            <ButtonLink href="/contact" variant="secondary">Contact support</ButtonLink>
          }
        />
      </PublicSection>
      <PublicSection tone="white" className="pt-0 md:pt-0">
        <div className="mx-auto max-w-3xl space-y-3" data-stagger="">
          {faqs.map((item) => (
            <details key={item.q} className="ns-card-hover rounded-card border border-ns-border bg-white p-4 shadow-sm">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-brand-navy">
                <span>{item.q}</span>
                <ChevronDown size={16} className="ns-faq-chevron shrink-0 text-slate-400" aria-hidden />
              </summary>
              <p className="mt-2 text-sm text-slate-600">{item.a}</p>
            </details>
          ))}
          <p className="ns-body pt-2">
            More references are available in the{" "}
            <Link href="/resources" className="font-semibold text-brand-navy hover:underline">
              Resources
            </Link>{" "}
            centre.
          </p>
        </div>
      </PublicSection>
    </PublicPage>
  );
}
