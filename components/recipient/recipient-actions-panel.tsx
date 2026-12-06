"use client";

import { useEffect, useState } from "react";
import { Badge, Button, Card, Input } from "@/components/design-system/ui";
import { apiFetch } from "@/lib/client-api";

/**
 * Receiver controls for the public tracking hub.
 * Requires a valid recipient token for PATCH /api/recipient/[token].
 */
export function RecipientActionsPanel({
  token,
  trackingNumber
}: {
  token?: string | null;
  demonstration?: boolean;
  trackingNumber?: string;
}) {
  const [instructions, setInstructions] = useState("");
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleWindow, setRescheduleWindow] = useState("09:00–12:00");
  const [collectionPointNote, setCollectionPointNote] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [pod, setPod] = useState<{ signedBy?: string; capturedAt?: string; notes?: string } | null>(null);
  const [exceptionMessage, setExceptionMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    void (async () => {
      const result = await apiFetch<Record<string, unknown>>(`/api/recipient/${encodeURIComponent(token)}`);
      if (cancelled || !result.ok) return;
      const data = result.data;
      if (typeof data.deliveryInstructions === "string") setInstructions(data.deliveryInstructions);
      const proof = data.proofOfDelivery as { signedBy?: string; capturedAt?: string; notes?: string } | null;
      if (proof) setPod(proof);
      if (typeof data.exceptionMessage === "string") setExceptionMessage(data.exceptionMessage);
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function patchRecipient(body: Record<string, unknown>) {
    if (!token) return;
    setNotice("");
    setBusy(true);
    const result = await apiFetch(`/api/recipient/${encodeURIComponent(token)}`, {
      method: "PATCH",
      body: JSON.stringify(body)
    });
    setBusy(false);
    if (!result.ok) {
      setNotice(result.error || "Could not save recipient preference.");
      return;
    }
    setNotice("Preference saved for this shipment.");
  }

  if (!token) {
    return (
      <Card className="space-y-2 text-sm text-slate-600">
        <p className="font-semibold text-brand-navy">Receiver actions</p>
        <p>
          Delivery preferences open when you use your secure recipient link from your booking confirmation. Public
          tracking stays read-only.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold text-brand-navy">Receiver dashboard</p>
          <Badge tone="success">Secure token</Badge>
        </div>
        <p className="ns-meta">
          {trackingNumber ? `Shipment ${trackingNumber}. ` : null}
          Changes are saved directly to your shipment record.
        </p>
      </Card>

      <Card className="space-y-3">
        <h2 className="font-semibold text-brand-navy">Delivery instructions</h2>
        <textarea
          className="focus-ring min-h-[90px] w-full rounded-input border border-slate-300 p-3 text-sm"
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          aria-label="Delivery instructions"
          placeholder="Add gate code or drop-off instructions…"
        />
        <Button
          type="button"
          variant="secondary"
          disabled={busy}
          onClick={() => void patchRecipient({ action: "instructions", deliveryInstructions: instructions })}
        >
          Save instructions
        </Button>
      </Card>

      <Card className="space-y-3">
        <h2 className="font-semibold text-brand-navy">Reschedule delivery</h2>
        <Input type="date" value={rescheduleDate} onChange={(e) => setRescheduleDate(e.target.value)} aria-label="Reschedule date" />
        <Input
          value={rescheduleWindow}
          onChange={(e) => setRescheduleWindow(e.target.value)}
          aria-label="Preferred window"
          placeholder="Preferred time window"
        />
        <Button
          type="button"
          disabled={busy}
          onClick={() => {
            if (!rescheduleDate) {
              setNotice("Choose a reschedule date.");
              return;
            }
            const start = new Date(`${rescheduleDate}T09:00:00`);
            const end = new Date(start.getTime() + 3 * 3600000);
            void patchRecipient({
              action: "appointment",
              appointmentStart: start.toISOString(),
              appointmentEnd: end.toISOString(),
              preferredWindow: rescheduleWindow,
              notes: rescheduleWindow
            });
          }}
        >
          Request reschedule
        </Button>
      </Card>

      <Card className="space-y-3">
        <h2 className="font-semibold text-brand-navy">Hold for pickup</h2>
        <Input
          value={collectionPointNote}
          onChange={(e) => setCollectionPointNote(e.target.value)}
          placeholder="Preferred collection hub or note…"
          aria-label="Collection point preference"
        />
        <Button
          type="button"
          variant="secondary"
          disabled={busy}
          onClick={() =>
            void patchRecipient({
              action: "hold",
              notes: collectionPointNote || "Hold for recipient collection"
            })
          }
        >
          Request collection hold
        </Button>
      </Card>

      <Card className="space-y-2">
        <h2 className="font-semibold text-brand-navy">Delivery exceptions</h2>
        {exceptionMessage ? (
          <p className="rounded-input border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">{exceptionMessage}</p>
        ) : (
          <p className="text-sm text-slate-600">No active delivery exception recorded for this shipment.</p>
        )}
      </Card>

      <Card className="space-y-2">
        <h2 className="font-semibold text-brand-navy">Proof of delivery</h2>
        {pod ? (
          <div className="rounded-input border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950">
            {pod.signedBy ? <p>Signed by {pod.signedBy}</p> : null}
            {pod.capturedAt ? <p>Captured {new Date(pod.capturedAt).toLocaleString()}</p> : null}
            {pod.notes ? <p className="mt-1">{pod.notes}</p> : null}
          </div>
        ) : (
          <p className="text-sm text-slate-600">No proof-of-delivery is available yet.</p>
        )}
      </Card>

      {notice ? <p className="text-sm text-slate-600">{notice}</p> : null}
    </div>
  );
}
