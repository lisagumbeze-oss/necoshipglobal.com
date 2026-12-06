import { jsonOk, requireSession } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { memoryStore } from "@/lib/repository/memory-store";

export async function GET() {
  const { session, error } = await requireSession();
  if (error || !session?.user.id) return error!;

  if (isDatabaseConfigured()) {
    try {
      const shipments = await prisma.shipment.findMany({
        where: { userId: session.user.id },
        select: { createdAt: true, amountCents: true },
        orderBy: { createdAt: "asc" }
      });

      const byMonth = new Map<string, number>();
      for (const s of shipments) {
        const key = s.createdAt.toISOString().slice(0, 7);
        byMonth.set(key, (byMonth.get(key) ?? 0) + (s.amountCents ?? 0));
      }

      const series = Array.from(byMonth.entries()).map(([month, cents]) => ({
        month,
        spendUsd: Math.round(cents / 100)
      }));
      return jsonOk(series);
    } catch {
      return jsonOk([]);
    }
  }

  const series =
    (memoryStore as { spendSeries?: Array<{ month: string; spendUsd: number }> }).spendSeries ?? [];
  return jsonOk(series);
}
