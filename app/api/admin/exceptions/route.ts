import { jsonOk, requirePermission } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { memoryStore } from "@/lib/repository/memory-store";

export async function GET(request: Request) {
  const { error } = await requirePermission("shipments.view");
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").toLowerCase();
  const type = (searchParams.get("type") ?? "").toLowerCase();
  const assignee = (searchParams.get("assignee") ?? "").toLowerCase();

  let rows: Array<{
    id: string;
    trackingNumber: string;
    type: string;
    priority: string;
    region: string;
    assignee: string;
    raisedAt: string;
    slaMinutes: number;
    note: string;
  }> = [];

  if (isDatabaseConfigured()) {
    try {
      const dbExceptions = await prisma.exception.findMany({
        orderBy: { createdAt: "desc" },
        include: { shipment: { select: { trackingNumber: true, origin: true, destination: true } } }
      });
      rows = dbExceptions.map((e) => ({
        id: e.id,
        trackingNumber: e.shipment.trackingNumber,
        type: e.type,
        priority: e.priority <= 1 ? "Critical" : e.priority === 2 ? "High" : "Normal",
        region: e.shipment.destination || e.shipment.origin || "—",
        assignee: e.assignedTo || "Unassigned",
        raisedAt: e.createdAt.toISOString(),
        slaMinutes: e.slaDeadline
          ? Math.max(0, Math.round((e.slaDeadline.getTime() - Date.now()) / 60000))
          : 240,
        note: e.notes || ""
      }));
    } catch {
      rows = [];
    }
  } else {
    rows = memoryStore.exceptions.map((e) => ({
      id: String(e.id ?? e.trackingNumber ?? ""),
      trackingNumber: String(e.trackingNumber ?? e.id ?? ""),
      type: String(e.type ?? ""),
      priority: String(e.priority ?? "Normal"),
      region: String(e.region ?? "—"),
      assignee: String(e.assignee ?? "Unassigned"),
      raisedAt: String(e.raisedAt ?? ""),
      slaMinutes: Number(e.slaMinutes ?? 240),
      note: String(e.notes ?? e.note ?? "")
    }));
  }

  if (q) rows = rows.filter((e) => `${e.trackingNumber} ${e.type} ${e.note}`.toLowerCase().includes(q));
  if (type) rows = rows.filter((e) => e.type.toLowerCase().includes(type));
  if (assignee) rows = rows.filter((e) => e.assignee.toLowerCase().includes(assignee));

  return jsonOk(rows);
}
