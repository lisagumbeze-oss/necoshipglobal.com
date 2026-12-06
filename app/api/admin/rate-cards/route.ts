import { jsonOk, requirePermission } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { titleStatus } from "@/lib/query-api";
import { memoryStore } from "@/lib/repository/memory-store";

export async function GET(request: Request) {
  const { error } = await requirePermission("pricing.view");
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").toLowerCase();
  const carrier = (searchParams.get("carrier") ?? "").toLowerCase();
  const serviceType = (searchParams.get("serviceType") ?? "").toLowerCase();

  let rows: Array<{
    id: string;
    name: string;
    originZone: string;
    destinationZone: string;
    weightBracketKg: string;
    serviceType: string;
    carrier: string;
    baseRateUsd: number;
    perKgUsd: number;
    effectiveFrom: string;
  }> = [];

  if (isDatabaseConfigured()) {
    try {
      const dbCards = await prisma.rateCard.findMany({ orderBy: { createdAt: "desc" } });
      rows = dbCards.map((r) => ({
        id: r.id,
        name: r.name,
        originZone: r.originZone,
        destinationZone: r.destZone,
        weightBracketKg: `${r.weightMinKg}–${r.weightMaxKg}`,
        serviceType: titleStatus(r.serviceType),
        carrier: r.carrier ?? "NecoShip",
        baseRateUsd: r.baseCents / 100,
        perKgUsd: r.perKgCents / 100,
        effectiveFrom: r.effectiveFrom.toISOString().slice(0, 10)
      }));
    } catch {
      rows = [];
    }
  } else {
    rows = memoryStore.rateCards.map((r) => ({
      id: String(r.id),
      name: String(r.name ?? ""),
      originZone: String(r.originZone ?? ""),
      destinationZone: String(r.destZone ?? ""),
      weightBracketKg: `${r.weightMinKg ?? 0}–${r.weightMaxKg ?? 70}`,
      serviceType: titleStatus(String(r.serviceType ?? "")),
      carrier: String(r.carrier ?? "NecoShip"),
      baseRateUsd: Number(r.baseCents ?? 0) / 100,
      perKgUsd: Number(r.perKgCents ?? 0) / 100,
      effectiveFrom: String(r.effectiveFrom ?? "")
    }));
  }

  if (q) {
    rows = rows.filter((r) =>
      `${r.name} ${r.originZone} ${r.destinationZone} ${r.weightBracketKg} ${r.serviceType} ${r.carrier}`.toLowerCase().includes(q)
    );
  }
  if (carrier) rows = rows.filter((r) => r.carrier.toLowerCase().includes(carrier));
  if (serviceType) rows = rows.filter((r) => r.serviceType.toLowerCase().includes(serviceType));

  return jsonOk(rows);
}
