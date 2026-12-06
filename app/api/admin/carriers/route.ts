import { jsonOk, requirePermission } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { memoryStore } from "@/lib/repository/memory-store";

export async function GET() {
  const { error } = await requirePermission("fleet.view");
  if (error) return error;

  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.carrierIntegration.findMany({
        orderBy: { carrier: "asc" }
      });
      return jsonOk(rows);
    } catch {
      return jsonOk([]);
    }
  }

  return jsonOk(memoryStore.carriers);
}
