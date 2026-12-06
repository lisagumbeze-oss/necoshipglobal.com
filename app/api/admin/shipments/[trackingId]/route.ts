import { z } from "zod";
import { jsonError, jsonOk, requirePermission } from "@/lib/api";
import {
  deleteAdminShipment,
  getShipmentByTracking,
  updateAdminShipment
} from "@/lib/repository/shipments";
import { writeAuditLog } from "@/lib/services/audit";
import { serializeTrackingShipment } from "@/lib/maps/serialize-tracking";

const patchSchema = z.object({
  status: z
    .enum([
      "DRAFT",
      "QUOTED",
      "BOOKED",
      "LABEL_CREATED",
      "PICKED_UP",
      "IN_TRANSIT",
      "CUSTOMS_HOLD",
      "ON_HOLD",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "EXCEPTION",
      "CANCELLED",
      "RETURNED"
    ])
    .optional(),
  progress: z.number().int().min(0).max(100).optional(),
  eta: z.string().nullable().optional(),
  currentLocation: z.string().nullable().optional(),
  origin: z.string().min(2).optional(),
  destination: z.string().min(2).optional(),
  senderName: z.string().nullable().optional(),
  senderPhone: z.string().nullable().optional(),
  senderEmail: z.union([z.string().email(), z.literal(""), z.null()]).optional(),
  senderAddress: z.string().nullable().optional(),
  recipientName: z.string().nullable().optional(),
  recipientPhone: z.string().nullable().optional(),
  recipientEmail: z.union([z.string().email(), z.literal(""), z.null()]).optional(),
  deliveryInstructions: z.string().nullable().optional(),
  carrier: z.string().nullable().optional(),
  serviceType: z.string().optional(),
  weightKg: z.number().nonnegative().nullable().optional(),
  lengthCm: z.number().nonnegative().nullable().optional(),
  widthCm: z.number().nonnegative().nullable().optional(),
  heightCm: z.number().nonnegative().nullable().optional(),
  amountCents: z.number().int().nonnegative().nullable().optional(),
  currency: z.string().trim().min(3).max(3).optional(),
  itemName: z.string().nullable().optional(),
  commodity: z.string().nullable().optional(),
  eventMessage: z.string().max(500).optional(),
  eventLocation: z.string().max(240).nullable().optional()
});

export async function GET(
  _request: Request,
  context: { params: { trackingId: string } }
) {
  const { error } = await requirePermission("shipments.view");
  if (error) return error;

  const trackingId = decodeURIComponent(context.params.trackingId);
  const shipment = await getShipmentByTracking(trackingId);
  if (!shipment) return jsonError("Shipment not found", 404);

  return jsonOk(serializeTrackingShipment(shipment as unknown as Record<string, unknown>));
}

export async function PATCH(
  request: Request,
  context: { params: { trackingId: string } }
) {
  const { session, error } = await requirePermission("shipments.manage");
  if (error || !session?.user.id) return error!;

  const trackingId = decodeURIComponent(context.params.trackingId);
  const raw = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(raw);
  if (!parsed.success) {
    return jsonError("Invalid update payload", 400, parsed.error.flatten());
  }

  const patch = {
    ...parsed.data,
    senderEmail: parsed.data.senderEmail === "" ? null : parsed.data.senderEmail,
    recipientEmail:
      parsed.data.recipientEmail === "" ? null : parsed.data.recipientEmail
  };

  const updated = await updateAdminShipment(trackingId, patch);
  if (!updated) return jsonError("Shipment not found", 404);

  await writeAuditLog({
    userId: session.user.id,
    action: "admin.shipment.updated",
    entityType: "Shipment",
    entityId: String(updated.id ?? trackingId),
    meta: { trackingNumber: trackingId, patch }
  });

  return jsonOk(updated);
}

export async function DELETE(
  _request: Request,
  context: { params: { trackingId: string } }
) {
  const { session, error } = await requirePermission("shipments.manage");
  if (error || !session?.user.id) return error!;

  const trackingId = decodeURIComponent(context.params.trackingId);
  const deleted = await deleteAdminShipment(trackingId);
  if (!deleted) return jsonError("Shipment not found", 404);

  await writeAuditLog({
    userId: session.user.id,
    action: "admin.shipment.deleted",
    entityType: "Shipment",
    entityId: trackingId,
    meta: { trackingNumber: trackingId }
  });

  return jsonOk({ ok: true, trackingNumber: trackingId });
}
