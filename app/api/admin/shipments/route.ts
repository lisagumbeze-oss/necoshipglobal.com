import { z } from "zod";
import { jsonError, jsonOk, requirePermission } from "@/lib/api";
import { titleStatus } from "@/lib/query-api";
import { ensureGlobalDemoData } from "@/lib/repository/ensure-demo";
import { bookShipment, listShipments } from "@/lib/repository/shipments";
import { findUserByEmail, findUserById } from "@/lib/repository/users";
import { writeAuditLog } from "@/lib/services/audit";
import { memoryStore } from "@/lib/repository/memory-store";

export async function GET(request: Request) {
  const { error } = await requirePermission("shipments.view");
  if (error) return error;
  ensureGlobalDemoData();

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").toLowerCase();
  const status = (searchParams.get("status") ?? "").toLowerCase();
  const customer = (searchParams.get("customer") ?? "").toLowerCase();
  const carrier = (searchParams.get("carrier") ?? "").toLowerCase();
  const originCountry = (searchParams.get("originCountry") ?? "").toLowerCase();
  const destinationCountry = (searchParams.get("destinationCountry") ?? "").toLowerCase();
  const exceptionOnly =
    searchParams.get("exceptionOnly") === "true" || searchParams.get("exceptionOnly") === "1";
  const customsStatus = (searchParams.get("customsStatus") ?? "").toLowerCase();

  const rawRows = await listShipments();

  let rows = rawRows.map((raw) => {
    const s = raw as unknown as Record<string, unknown>;
    const originAddr = s.originAddress as { city?: string; country?: string } | null | undefined;
    const destAddr = s.destinationAddress as { city?: string; country?: string } | null | undefined;
    const origin =
      (s.origin as string | undefined) ||
      [originAddr?.city, originAddr?.country].filter(Boolean).join(", ") ||
      "—";
    const destination =
      (s.destination as string | undefined) ||
      [destAddr?.city, destAddr?.country].filter(Boolean).join(", ") ||
      "—";

    const customs = memoryStore.customs.find(
      (c) => String(c.shipmentId ?? "") === String(s.id) || String(c.trackingNumber ?? "") === String(s.trackingNumber)
    );
    const statusCode = String(s.status ?? "BOOKED");

    return {
      id: String(s.trackingNumber ?? ""),
      trackingNumber: String(s.trackingNumber ?? ""),
      origin,
      destination,
      service: titleStatus(String(s.serviceType ?? "EXPRESS_AIR")),
      serviceType: String(s.serviceType ?? "EXPRESS_AIR"),
      status: titleStatus(statusCode),
      statusCode,
      progress: typeof s.progress === "number" ? s.progress : 0,
      eta: s.eta ? new Date(String(s.eta)).toISOString() : "",
      pickedUpAt: s.pickedUpAt ? new Date(String(s.pickedUpAt)).toISOString() : "",
      weightKg: Number(s.weightKg ?? 0),
      lengthCm: typeof s.lengthCm === "number" ? s.lengthCm : null,
      widthCm: typeof s.widthCm === "number" ? s.widthCm : null,
      heightCm: typeof s.heightCm === "number" ? s.heightCm : null,
      amountCents: Number(s.amountCents ?? 0),
      costUsd: Number(s.amountCents ?? 0) / 100,
      currency: String(s.currency ?? "USD"),
      updatedAt: String(s.updatedAt ?? new Date().toISOString()),
      createdAt: String(s.createdAt ?? new Date().toISOString()),
      senderName: (s.senderName as string | null | undefined) ?? "",
      senderPhone: (s.senderPhone as string | null | undefined) ?? "",
      senderEmail: (s.senderEmail as string | null | undefined) ?? "",
      senderAddress: (s.senderAddress as string | null | undefined) ?? origin,
      recipient: String(s.recipientName ?? ""),
      recipientPhone: (s.recipientPhone as string | null | undefined) ?? "",
      recipientEmail: (s.recipientEmail as string | null | undefined) ?? (s.guestEmail as string | null | undefined) ?? "",
      deliveryInstructions: (s.deliveryInstructions as string | null | undefined) ?? "",
      currentLocation: (s.currentLocation as string | null | undefined) ?? "",
      itemName: (s.itemName as string | null | undefined) ?? (s.commodity as string | null | undefined) ?? "",
      commodity: (s.commodity as string | null | undefined) ?? "",
      customer: String(s.recipientName ?? "—"),
      carrier: String(s.carrier ?? "NecoShip"),
      exceptionFlag: ["EXCEPTION", "CUSTOMS_HOLD", "ON_HOLD"].includes(statusCode),
      originCountry: origin.split(",").pop()?.trim() ?? "",
      destinationCountry: destination.split(",").pop()?.trim() ?? "",
      customsStatus: customs ? titleStatus(String(customs.status ?? "UNDER_REVIEW")) : "Not Applicable"
    };
  });

  if (q) {
    rows = rows.filter((s) =>
      `${s.id} ${s.customer} ${s.carrier} ${s.origin} ${s.destination} ${s.recipient}`.toLowerCase().includes(q)
    );
  }
  if (status) rows = rows.filter((s) => s.status.toLowerCase().includes(status) || s.statusCode.toLowerCase().includes(status));
  if (customer) rows = rows.filter((s) => s.customer.toLowerCase().includes(customer));
  if (carrier) rows = rows.filter((s) => s.carrier.toLowerCase().includes(carrier));
  if (originCountry) rows = rows.filter((s) => s.originCountry.toLowerCase().includes(originCountry));
  if (destinationCountry) {
    rows = rows.filter((s) => s.destinationCountry.toLowerCase().includes(destinationCountry));
  }
  if (exceptionOnly) rows = rows.filter((s) => s.exceptionFlag);
  if (customsStatus) rows = rows.filter((s) => s.customsStatus.toLowerCase().includes(customsStatus));

  return jsonOk(rows);
}

const bookSchema = z.object({
  customerUserId: z.string().optional(),
  customerEmail: z.string().email().optional(),
  origin: z.string().min(2),
  destination: z.string().min(2),
  senderName: z.string().min(1).optional(),
  senderPhone: z.string().optional(),
  senderEmail: z.union([z.string().email(), z.literal("")]).optional(),
  senderAddress: z.string().optional(),
  recipientName: z.string().min(1),
  recipientPhone: z.string().optional(),
  recipientEmail: z.string().email().optional(),
  deliveryInstructions: z.string().optional(),
  weightKg: z.number().positive(),
  lengthCm: z.number().positive().optional(),
  widthCm: z.number().positive().optional(),
  heightCm: z.number().positive().optional(),
  declaredValueCents: z.number().int().nonnegative().optional(),
  commodity: z.string().optional(),
  itemName: z.string().optional(),
  hsCode: z.string().optional(),
  incoterms: z.string().optional(),
  serviceType: z.string().optional(),
  carrier: z.string().optional(),
  amountCents: z.number().int().nonnegative().optional().default(0),
  currency: z.string().optional(),
  promoCode: z.string().optional(),
  insuranceCents: z.number().int().nonnegative().optional(),
  hazmat: z.boolean().optional(),
  batteries: z.boolean().optional(),
  liquids: z.boolean().optional(),
  signatureRequired: z.boolean().optional(),
  costCenterCode: z.string().optional(),
  pickedUpAt: z.string().optional(),
  shippedAt: z.string().optional(),
  eta: z.string().optional(),
  schedulePickupWindow: z
    .object({ start: z.string(), end: z.string() })
    .optional()
});

export async function POST(request: Request) {
  const { session, error } = await requirePermission("shipments.create");
  if (error || !session?.user.id) return error!;

  const body = await request.json().catch(() => null);
  const parsed = bookSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid shipment payload", 400, parsed.error.flatten());

  const customer = parsed.data.customerUserId
    ? await findUserById(parsed.data.customerUserId)
    : parsed.data.customerEmail
      ? await findUserByEmail(parsed.data.customerEmail)
      : null;

  const actorUser = customer ?? (await findUserById(session.user.id).catch(() => null));

  let amountCents = parsed.data.amountCents;
  if (parsed.data.promoCode) {
    const promo = memoryStore.promos.find(
      (p) => String(p.code).toUpperCase() === parsed.data.promoCode!.toUpperCase() && p.active
    );
    if (promo && typeof promo.percentOff === "number") {
      amountCents = Math.round(amountCents * (1 - promo.percentOff / 100));
      promo.usedCount = Number(promo.usedCount ?? 0) + 1;
    }
  }

  try {
    const shipment = await bookShipment({
      ...parsed.data,
      senderEmail: parsed.data.senderEmail || undefined,
      commodity: parsed.data.commodity ?? parsed.data.itemName,
      recipientEmail: parsed.data.recipientEmail ?? parsed.data.customerEmail,
      guestEmail: parsed.data.customerEmail ?? parsed.data.recipientEmail,
      amountCents,
      userId: actorUser?.id
    });

    await writeAuditLog({
      userId: actorUser?.id ?? null,
      action: "admin.shipment.booked",
      entityType: "Shipment",
      entityId: shipment.id,
      meta: {
        trackingNumber: shipment.trackingNumber,
        customerUserId: actorUser?.id ?? null,
        amountCents
      }
    });

    return jsonOk(shipment, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create shipment";
    const status = message.toLowerCase().includes("sanctions") ? 403 : 400;
    return jsonError(message, status);
  }
}
