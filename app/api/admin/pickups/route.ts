import { z } from "zod";
import { jsonError, jsonOk, requirePermission } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { memoryStore } from "@/lib/repository/memory-store";

export async function GET() {
  const { error } = await requirePermission("dispatch.view");
  if (error) return error;

  if (isDatabaseConfigured()) {
    try {
      const pickups = await prisma.pickup.findMany({
        orderBy: { createdAt: "desc" },
        include: { shipment: { select: { trackingNumber: true, origin: true, destination: true } } }
      });
      return jsonOk(
        pickups.map((p) => ({
          id: p.id,
          shipmentId: p.shipmentId,
          trackingNumber: p.shipment.trackingNumber,
          origin: p.shipment.origin,
          destination: p.shipment.destination,
          scheduledStart: p.scheduledStart.toISOString(),
          scheduledEnd: p.scheduledEnd.toISOString(),
          status: p.status,
          carrierPickupId: p.carrierPickupId,
          createdAt: p.createdAt.toISOString()
        }))
      );
    } catch {
      return jsonOk([]);
    }
  }

  return jsonOk(memoryStore.pickups);
}

const patchSchema = z.object({ id: z.string(), status: z.string() });

export async function PATCH(request: Request) {
  const { error } = await requirePermission("dispatch.assign");
  if (error) return error;
  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid patch", 400);

  if (isDatabaseConfigured()) {
    try {
      const updated = await prisma.pickup.update({
        where: { id: parsed.data.id },
        data: { status: parsed.data.status }
      });
      return jsonOk(updated);
    } catch {
      return jsonError("Not found", 404);
    }
  }

  const pickup = memoryStore.pickups.find((p) => p.id === parsed.data.id) as { status?: string } | undefined;
  if (!pickup) return jsonError("Not found", 404);
  pickup.status = parsed.data.status;
  return jsonOk(pickup);
}
