import { jsonOk, requirePermission } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { memoryStore } from "@/lib/repository/memory-store";

export async function GET() {
  const { error } = await requirePermission("audit.view");
  if (error) return error;

  if (isDatabaseConfigured()) {
    try {
      const [dbAudit, dbSystem, dbWebhooks] = await Promise.all([
        prisma.auditLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 50,
          include: { user: { select: { name: true, email: true } } }
        }),
        prisma.systemLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
        prisma.webhookDelivery.findMany({
          orderBy: { createdAt: "desc" },
          take: 50,
          include: { endpoint: { select: { url: true } } }
        })
      ]);

      return jsonOk({
        auditLogs: dbAudit.map((a) => ({
          id: a.id,
          action: a.action,
          entityType: a.entityType ?? "System",
          entityId: a.entityId ?? "—",
          actor: a.user?.name || a.user?.email || "System",
          createdAt: a.createdAt.toISOString()
        })),
        apiLogs: [],
        webhookLogs: dbWebhooks.map((w) => ({
          id: w.id,
          endpoint: w.endpoint.url,
          event: w.event,
          status: w.success ? "Delivered" : w.attempts > 1 ? "Retrying" : "Failed",
          attempts: w.attempts,
          createdAt: w.createdAt.toISOString()
        })),
        systemEvents: dbSystem.map((e) => ({
          id: e.id,
          kind: e.source,
          message: e.message,
          createdAt: e.createdAt.toISOString()
        }))
      });
    } catch {
      /* fallback below */
    }
  }

  return jsonOk({
    auditLogs: memoryStore.auditLogs,
    apiLogs: [],
    webhookLogs: [],
    systemEvents: memoryStore.systemLogs
  });
}
