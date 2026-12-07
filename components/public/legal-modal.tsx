"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Modal } from "@/components/design-system/overlays";
import { Button } from "@/components/design-system/ui";
import { Card } from "@/components/design-system/ui";

export type LegalDocId = "terms" | "privacy" | "cookies";

const OPEN_LEGAL_EVENT = "necoship:open-legal";

type LegalContent = {
  title: string;
  updated: string;
  paragraphs: string[];
};

const LEGAL_DOCS: Record<LegalDocId, LegalContent> = {
  terms: {
    title: "Terms and Conditions",
    updated: "November 2, 2026",
    paragraphs: [
      "By creating an account or booking a shipment with NecoShip Global you agree to these Terms. Service availability, transit times, and rates are estimates unless confirmed in a signed enterprise agreement.",
      "Shippers are responsible for accurate addresses, commodity descriptions, HS codes, declared value, and prohibited-item compliance. Dangerous goods require approved documentation before tender. Liability limits follow the applicable waybill and international conventions unless additional insurance is purchased.",
      "Payment is due at booking unless invoice terms are approved. Unpaid labels may be voided. Claims for loss or damage must be filed with supporting evidence within the published claims window."
    ]
  },
  privacy: {
    title: "Privacy Policy",
    updated: "November 2, 2026",
    paragraphs: [
      "NecoShip Global collects account, shipment, payment, and device information to operate international courier and freight services. We process data to quote, book, track, bill, clear customs, prevent fraud, and improve reliability.",
      "We share data with carriers, customs brokers, payment processors, and cloud infrastructure providers only as needed to fulfill a shipment or legal obligation. We do not sell personal information.",
      "You may request access, correction, export, or deletion of personal data by contacting support@necoshipglobal.com. EU/UK residents may also lodge a complaint with a supervisory authority. Cookie preferences can be managed via the site cookie banner."
    ]
  },
  cookies: {
    title: "Cookie Policy",
    updated: "November 2, 2026",
    paragraphs: [
      "We use essential cookies for authentication, security, and load balancing. Analytics and preference cookies help us understand site performance and remember settings such as theme and units.",
      "You can accept or reject non-essential cookies from the consent banner. Blocking essential cookies may prevent sign-in and booking flows from working."
    ]
  }
};

export function openLegalPopup(doc: LegalDocId) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<LegalDocId>(OPEN_LEGAL_EVENT, { detail: doc }));
}

export function LegalPopupButton({
  doc,
  className,
  children
}: {
  doc: LegalDocId;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => openLegalPopup(doc)}
      className={className}
    >
      {children}
    </button>
  );
}

export function LegalPopupCard({
  doc,
  title,
  text
}: {
  doc: LegalDocId;
  title: string;
  text: string;
}) {
  return (
    <button
      type="button"
      onClick={() => openLegalPopup(doc)}
      className="block w-full text-left"
    >
      <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-card">
        <p className="ns-card-title">{title}</p>
        <p className="ns-body mt-2">{text}</p>
      </Card>
    </button>
  );
}

export function LegalModalHost() {
  const [activeDoc, setActiveDoc] = useState<LegalDocId | null>(null);

  useEffect(() => {
    const onOpen = (event: Event) => {
      const detail = (event as CustomEvent<LegalDocId>).detail;
      if (detail === "terms" || detail === "privacy" || detail === "cookies") {
        setActiveDoc(detail);
      }
    };
    window.addEventListener(OPEN_LEGAL_EVENT, onOpen);

    // Support direct ?legal=terms|privacy|cookies deep link as a pop-up
    const params = new URLSearchParams(window.location.search);
    const initial = params.get("legal");
    if (initial === "terms" || initial === "privacy" || initial === "cookies") {
      setActiveDoc(initial);
    }

    return () => window.removeEventListener(OPEN_LEGAL_EVENT, onOpen);
  }, []);

  const content = activeDoc ? LEGAL_DOCS[activeDoc] : null;

  return (
    <Modal
      open={Boolean(content)}
      onClose={() => setActiveDoc(null)}
      title={content?.title ?? ""}
      description={content ? `Last updated: ${content.updated}` : undefined}
      className="w-[min(100%-1.5rem,40rem)] max-h-[85vh] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2 text-xs">
            {(["terms", "privacy", "cookies"] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveDoc(id)}
                className={`rounded-input px-2.5 py-1 font-semibold transition ${
                  activeDoc === id
                    ? "bg-brand-navy text-white dark:bg-brand-yellow dark:text-brand-navy"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {LEGAL_DOCS[id].title}
              </button>
            ))}
          </div>
          <Button type="button" variant="secondary" onClick={() => setActiveDoc(null)}>
            Close
          </Button>
        </div>
      }
    >
      <div className="max-h-[52vh] space-y-4 overflow-y-auto pr-1 text-sm leading-6 text-slate-700 dark:text-slate-300">
        {content?.paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </Modal>
  );
}
