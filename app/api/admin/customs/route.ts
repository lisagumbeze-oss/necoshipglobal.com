import { z } from "zod";
import { jsonError, jsonOk, requirePermission } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { titleStatus } from "@/lib/query-api";
import { addTrackingEvent } from "@/lib/repository/shipments";
import { memoryStore } from "@/lib/repository/memory-store";
import { sendEmail } from "@/lib/services/email";

export async function GET(request: Request) {
  const { error } = await requirePermission("customs.view");
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").toLowerCase();
  const customsStatusFilter = (
    searchParams.get("customsStatus") ??
    searchParams.get("status") ??
    ""
  ).toLowerCase();

  if (isDatabaseConfigured()) {
    try {
      const dbClearances = await prisma.customsClearance.findMany({
        orderBy: { updatedAt: "desc" },
        include: { shipment: true }
      });

      let rows = dbClearances.map((c) => {
        const s = c.shipment;
        const customsStatus = titleStatus(c.status);
        const checklist = (c.docsChecklist as { required?: string[]; received?: string[] } | null) ?? null;
        const missingDocs =
          checklist?.required?.filter((d) => !(checklist.received ?? []).includes(d)) ?? [];
        const origin = s.origin || "—";
        const destination = s.destination || "—";

        return {
          id: s.trackingNumber,
          clearanceId: c.id,
          origin,
          destination,
          service: titleStatus(s.serviceType),
          status: customsStatus,
          eta: s.eta ? s.eta.toISOString().slice(0, 10) : "—",
          weightKg: s.weightKg ?? 0,
          costUsd: (s.amountCents ?? 0) / 100,
          updatedAt: c.updatedAt.toISOString(),
          recipient: s.recipientName ?? "",
          customer: s.recipientName ?? "—",
          carrier: s.carrier ?? "NecoShip",
          exceptionFlag: s.status === "CUSTOMS_HOLD" || s.status === "EXCEPTION",
          originCountry: origin.split(",").pop()?.trim() ?? "",
          destinationCountry: destination.split(",").pop()?.trim() ?? "",
          customsStatus,
          broker: "NecoShip Brokerage",
          brokerNotes: c.brokerNotes ?? "",
          missingDocs,
          docsChecklist: checklist
        };
      });

      if (q) {
        rows = rows.filter((r) => `${r.id} ${r.customer} ${r.customsStatus}`.toLowerCase().includes(q));
      }
      if (customsStatusFilter && customsStatusFilter !== "all") {
        rows = rows.filter((r) => r.customsStatus.toLowerCase().includes(customsStatusFilter));
      }

      return jsonOk(rows);
    } catch {
      return jsonOk([]);
    }
  }

  let rows = memoryStore.customs.map((c) => {
    const shipmentId = String(c.shipmentId ?? "");
    const shipment = memoryStore.shipments.find((s) => s.id === shipmentId);
    const customsStatus = titleStatus(String(c.status ?? "UNDER_REVIEW"));
    return {
      id: String(c.trackingNumber ?? shipment?.trackingNumber ?? c.id),
      clearanceId: String(c.id),
      origin: shipment?.origin ?? "—",
      destination: shipment?.destination ?? "—",
      service: shipment ? titleStatus(shipment.serviceType) : "—",
      status: customsStatus,
      eta: shipment?.eta ? new Date(shipment.eta).toLocaleDateString() : "—",
      weightKg: shipment?.weightKg ?? 0,
      costUsd: (shipment?.amountCents ?? 0) / 100,
      updatedAt: String(c.updatedAt ?? shipment?.updatedAt ?? ""),
      recipient: shipment?.recipientName ?? "",
      customer: shipment?.recipientName ?? "—",
      carrier: shipment?.carrier ?? "NecoShip",
      exceptionFlag: false,
      originCountry: (shipment?.origin ?? "").split(",").pop()?.trim() ?? "",
      destinationCountry: (shipment?.destination ?? "").split(",").pop()?.trim() ?? "",
      customsStatus,
      broker: String(c.broker ?? ""),
      brokerNotes: c.brokerNotes != null ? String(c.brokerNotes) : "",
      missingDocs: Array.isArray(c.missingDocs) ? (c.missingDocs as string[]) : [],
      docsChecklist: c.docsChecklist ?? null
    };
  });

  if (q) {
    rows = rows.filter((r) => `${r.id} ${r.customer} ${r.customsStatus}`.toLowerCase().includes(q));
  }
  if (customsStatusFilter && customsStatusFilter !== "all") {
    rows = rows.filter((r) => r.customsStatus.toLowerCase().includes(customsStatusFilter));
  }

  return jsonOk(rows);
}

const patchSchema = z.object({
  clearanceId: z.string().optional(),
  trackingNumber: z.string().optional(),
  status: z.enum(["DOCS_PENDING", "UNDER_REVIEW", "CLEARED", "REJECTED", "HOLD"]).optional(),
  broker: z.string().optional(),
  brokerNotes: z.string().optional(),
  markDocReceived: z.string().optional(),
  messageToShipper: z.string().optional()
});

export async function PATCH(request: Request) {
  const { session, error } = await requirePermission("customs.manage");
  if (error || !session) return error!;

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid customs update", 400);

  if (isDatabaseConfigured()) {
    try {
      const existing = await prisma.customsClearance.findFirst({
        where: parsed.data.clearanceId
          ? { id: parsed.data.clearanceId }
          : parsed.data.trackingNumber
            ? { shipment: { trackingNumber: parsed.data.trackingNumber } }
            : undefined,
        include: { shipment: true }
      });
      if (!existing) return jsonError("Customs clearance not found", 404);

      const checklist = (existing.docsChecklist as { required: string[]; received: string[] } | null) ?? {
        required: [],
        received: []
      };
      if (parsed.data.markDocReceived && !checklist.received.includes(parsed.data.markDocReceived)) {
        checklist.received = [...checklist.received, parsed.data.markDocReceived];
      }

      const updated = await prisma.customsClearance.update({
        where: { id: existing.id },
        data: {
          status: parsed.data.status ?? existing.status,
          brokerNotes: parsed.data.brokerNotes ?? existing.brokerNotes,
          docsChecklist: checklist,
          clearedAt: parsed.data.status === "CLEARED" ? new Date() : existing.clearedAt
        }
      });

      if (parsed.data.status) {
        if (parsed.data.status === "CLEARED") {
          await addTrackingEvent({
            trackingNumber: existing.shipment.trackingNumber,
            status: "IN_TRANSIT",
            description: "Customs cleared by broker"
          });
        } else if (parsed.data.status === "HOLD" || parsed.data.status === "DOCS_PENDING") {
          await addTrackingEvent({
            trackingNumber: existing.shipment.trackingNumber,
            status: "CUSTOMS_HOLD",
            description: parsed.data.brokerNotes || "Customs hold — documents under review"
          });
        } else if (parsed.data.status === "REJECTED") {
          await addTrackingEvent({
            trackingNumber: existing.shipment.trackingNumber,
            status: "EXCEPTION",
            description: "Customs clearance rejected"
          });
        }
      }

      if (parsed.data.messageToShipper) {
        const email = existing.shipment.recipientEmail ?? existing.shipment.senderEmail;
        if (email) {
          await sendEmail({
            to: email,
            subject: `Customs update for ${existing.shipment.trackingNumber}`,
            html: `<p>${parsed.data.messageToShipper}</p>`
          });
        }
      }

      return jsonOk(updated);
    } catch {
      return jsonError("Could not update customs clearance", 500);
    }
  }

  const row = memoryStore.customs.find((c) => {
    if (parsed.data.clearanceId && String(c.id) === parsed.data.clearanceId) return true;
    if (parsed.data.trackingNumber && String(c.trackingNumber) === parsed.data.trackingNumber) return true;
    return false;
  });
  if (!row) return jsonError("Customs clearance not found", 404);

  if (parsed.data.status) row.status = parsed.data.status;
  if (parsed.data.broker) row.broker = parsed.data.broker;
  if (parsed.data.brokerNotes != null) row.brokerNotes = parsed.data.brokerNotes;
  row.updatedAt = new Date().toISOString();

  return jsonOk(row);
}
