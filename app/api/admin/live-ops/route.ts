import { jsonOk, requirePermission } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { titleStatus } from "@/lib/query-api";
import { memoryStore } from "@/lib/repository/memory-store";

export async function GET(request: Request) {
  const { error } = await requirePermission("shipments.view");
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").toLowerCase();
  const region = searchParams.get("region");
  const status = searchParams.get("status");
  const serviceType = searchParams.get("serviceType");
  const carrier = (searchParams.get("carrier") ?? "").toLowerCase();

  let rows: Array<{
    id: string;
    serviceType: string;
    serviceTypeCode: string;
    carrier: string;
    region: string;
    route: string;
    origin: string;
    destination: string;
    currentLocation: string | null;
    progress: number;
    status: string;
    statusCode: string;
    itemName: string | null;
  }> = [];

  if (isDatabaseConfigured()) {
    try {
      const shipments = await prisma.shipment.findMany({
        orderBy: { updatedAt: "desc" },
        take: 100
      });
      rows = shipments.map((s) => ({
        id: s.trackingNumber,
        serviceType: titleStatus(s.serviceType),
        serviceTypeCode: s.serviceType,
        carrier: s.carrier || "NecoShip",
        region: (s.destination || s.origin || "Global").split(",").pop()?.trim() || "Global",
        route: `${s.origin || "Origin"} → ${s.destination || "Destination"}`,
        origin: s.origin || "",
        destination: s.destination || "",
        currentLocation: s.currentLocation ?? null,
        progress: s.progress ?? 0,
        status: titleStatus(s.status),
        statusCode: s.status,
        itemName: s.itemName ?? s.commodity ?? null
      }));
    } catch {
      rows = [];
    }
  } else {
    rows = memoryStore.shipments.map((s) => ({
      id: s.trackingNumber,
      serviceType: titleStatus(s.serviceType),
      serviceTypeCode: s.serviceType,
      carrier: s.carrier || "NecoShip",
      region: (s.destination || s.origin || "Global").split(",").pop()?.trim() || "Global",
      route: `${s.origin} → ${s.destination}`,
      origin: s.origin,
      destination: s.destination,
      currentLocation: null,
      progress: 0,
      status: titleStatus(s.status),
      statusCode: s.status,
      itemName: s.commodity ?? null
    }));
  }

  if (q) rows = rows.filter((r) => `${r.id} ${r.carrier} ${r.route}`.toLowerCase().includes(q));
  if (carrier && carrier !== "all") rows = rows.filter((r) => r.carrier.toLowerCase().includes(carrier));
  if (region && region !== "All") rows = rows.filter((r) => r.region.toLowerCase().includes(region.toLowerCase()));
  if (status && status !== "All") rows = rows.filter((r) => r.status.toLowerCase().includes(status.toLowerCase()));
  if (serviceType && serviceType !== "All") rows = rows.filter((r) => r.serviceType.toLowerCase().includes(serviceType.toLowerCase()));

  return jsonOk(rows);
}
