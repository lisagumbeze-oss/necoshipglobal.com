import { z } from "zod";
import { jsonError, jsonOk, requireSession } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { memoryStore } from "@/lib/repository/memory-store";
import { getShipmentByTracking } from "@/lib/repository/shipments";
import { sendContactEmails } from "@/lib/services/shipment-notifications";
import { generateClaimNumber } from "@/lib/tracking-number";

const schema = z.object({
  trackingNumber: z.string().min(3),
  type: z.enum(["damage", "loss", "delay", "DAMAGE", "LOSS", "DELAY", "MISSING_CONTENTS", "OTHER"]),
  description: z.string().min(5),
  amountCents: z.number().int().nonnegative().optional()
});

function enrichMemory(claim: (typeof memoryStore.claims)[number]) {
  const shipment = memoryStore.shipments.find((s) => s.id === claim.shipmentId);
  return { ...claim, trackingNumber: shipment?.trackingNumber ?? null };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const number = searchParams.get("number");
  const q = (searchParams.get("q") ?? "").toLowerCase();

  if (isDatabaseConfigured()) {
    try {
      if (number) {
        const claim = await prisma.claim.findFirst({
          where: { number: number.toUpperCase() },
          include: {
            shipment: { select: { trackingNumber: true } },
            user: { select: { name: true, email: true, companyName: true } }
          }
        });
        if (!claim) return jsonError("Claim not found", 404);
        return jsonOk([
          {
            id: claim.id,
            number: claim.number,
            shipmentId: claim.shipmentId,
            trackingNumber: claim.shipment.trackingNumber,
            userId: claim.userId,
            customer: claim.user.companyName || claim.user.name || claim.user.email,
            type: claim.type,
            description: claim.description,
            amountCents: claim.amountCents,
            status: claim.status,
            createdAt: claim.createdAt.toISOString(),
            updatedAt: claim.updatedAt.toISOString()
          }
        ]);
      }

      const { session, error } = await requireSession();
      if (error || !session?.user.id) return error!;
      const isStaff = session.user.role === "admin" || Boolean(session.user.staffRole);

      const dbClaims = await prisma.claim.findMany({
        where: isStaff ? undefined : { userId: session.user.id },
        orderBy: { createdAt: "desc" },
        include: {
          shipment: { select: { trackingNumber: true } },
          user: { select: { name: true, email: true, companyName: true } }
        }
      });

      let rows = dbClaims.map((c) => ({
        id: c.id,
        number: c.number,
        shipmentId: c.shipmentId,
        trackingNumber: c.shipment.trackingNumber,
        userId: c.userId,
        customer: c.user.companyName || c.user.name || c.user.email,
        type: c.type,
        description: c.description,
        amountCents: c.amountCents,
        status: c.status,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString()
      }));

      if (q) {
        rows = rows.filter((c) =>
          `${c.number} ${c.type} ${c.description} ${c.trackingNumber} ${c.customer}`.toLowerCase().includes(q)
        );
      }

      return jsonOk(rows);
    } catch {
      return jsonOk([]);
    }
  }

  if (number) {
    const claim = memoryStore.claims.find((c) => c.number.toUpperCase() === number.toUpperCase());
    if (!claim) return jsonError("Claim not found", 404);
    return jsonOk([enrichMemory(claim)]);
  }

  const { session, error } = await requireSession();
  if (error || !session?.user.id) return error!;
  const isStaff = session.user.role === "admin" || Boolean(session.user.staffRole);

  let claims = isStaff
    ? memoryStore.claims.slice()
    : memoryStore.claims.filter((c) => c.userId === session.user.id);

  if (q) {
    claims = claims.filter(
      (c) =>
        c.number.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }

  return jsonOk(claims.map(enrichMemory).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}

export async function POST(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session?.user.id) return error!;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid claim", 400, parsed.error.flatten());

  const shipment = await getShipmentByTracking(parsed.data.trackingNumber);
  if (!shipment) return jsonError("Shipment not found", 404);

  if (isDatabaseConfigured()) {
    try {
      const created = await prisma.claim.create({
        data: {
          number: generateClaimNumber(),
          shipmentId: String(shipment.id),
          userId: session.user.id,
          type: parsed.data.type.toUpperCase(),
          description: parsed.data.description,
          amountCents: parsed.data.amountCents ?? null,
          status: "SUBMITTED"
        },
        include: { shipment: { select: { trackingNumber: true } } }
      });

      if (session.user.email) {
        await sendContactEmails({
          name: session.user.name || session.user.email,
          email: session.user.email,
          company: null,
          issueType: `Claim ${created.number} (${created.type})`,
          trackingNumber: created.shipment.trackingNumber,
          message: parsed.data.description
        });
      }

      return jsonOk(
        {
          ...created,
          trackingNumber: created.shipment.trackingNumber,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString()
        },
        { status: 201 }
      );
    } catch {
      return jsonError("Could not create claim", 500);
    }
  }

  const claim = {
    id: `clm_${Date.now()}`,
    number: generateClaimNumber(),
    shipmentId: shipment.id,
    userId: session.user.id,
    type: parsed.data.type.toUpperCase(),
    description: parsed.data.description,
    amountCents: parsed.data.amountCents ?? null,
    status: "SUBMITTED",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  memoryStore.claims.unshift(claim);
  return jsonOk(enrichMemory(claim), { status: 201 });
}
