import { jsonOk, requirePermission } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { memoryStore } from "@/lib/repository/memory-store";

const regionMap: Record<string, "US" | "EU" | "APAC" | "ME"> = {
  LAX: "US",
  JFK: "US",
  ORD: "US",
  FRA: "EU",
  LHR: "EU",
  NRT: "APAC",
  SIN: "APAC",
  DXB: "ME"
};

export async function GET() {
  const { error } = await requirePermission("fleet.view");
  if (error) return error;

  if (isDatabaseConfigured()) {
    try {
      const dbDrivers = await prisma.driverProfile.findMany({
        include: {
          user: { select: { name: true, email: true } },
          _count: { select: { pickups: true } }
        }
      });
      return jsonOk(
        dbDrivers.map((d) => ({
          id: d.id,
          name: d.user.name || d.user.email,
          region: regionMap[d.region ?? "LAX"] ?? ("US" as const),
          status: d.status === "ON_DUTY" ? ("On Duty" as const) : ("Off Duty" as const),
          currentAssignments: d._count.pickups,
          rating: d.rating ?? 0
        }))
      );
    } catch {
      return jsonOk([]);
    }
  }

  const rows = memoryStore.drivers.map((d) => {
    const regionKey = String(d.region ?? "LAX");
    return {
      id: String(d.id),
      name: String(d.name),
      region: regionMap[regionKey] ?? ("US" as const),
      status: String(d.status ?? "Off Duty") as "On Duty" | "Off Duty",
      currentAssignments: Number(d.assignments ?? d.currentAssignments ?? 0),
      rating: Number(d.rating ?? 0)
    };
  });

  return jsonOk(rows);
}
