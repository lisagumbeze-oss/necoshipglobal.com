import { jsonError, jsonOk, requirePermission } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { memoryStore } from "@/lib/repository/memory-store";

export async function GET(_: Request, ctx: { params: { customerId: string } }) {
  const { error } = await requirePermission("customers.view");
  if (error) return error;

  if (isDatabaseConfigured()) {
    try {
      const u = await prisma.user.findUnique({
        where: { id: ctx.params.customerId },
        include: {
          shipments: {
            orderBy: { createdAt: "desc" },
            select: {
              trackingNumber: true,
              origin: true,
              destination: true,
              serviceType: true,
              status: true,
              amountCents: true,
              createdAt: true
            }
          },
          tickets: {
            orderBy: { createdAt: "desc" },
            select: { number: true, subject: true, status: true, createdAt: true }
          }
        }
      });
      if (!u) return jsonError("Customer not found", 404);
      return jsonOk({
        id: u.id,
        name: u.companyName || u.name || u.email,
        email: u.email,
        phone: u.phone,
        type: u.accountType,
        country: u.country || "—",
        joinDate: u.createdAt.toISOString().slice(0, 10),
        status: "Active",
        totalShipments: u.shipments.length,
        totalRevenueUsd: Math.round(
          u.shipments.reduce((sum, s) => sum + (s.amountCents ?? 0), 0) / 100
        ),
        creditLimitUsd: u.creditLimitCents != null ? Math.round(u.creditLimitCents / 100) : undefined,
        shipments: u.shipments,
        tickets: u.tickets
      });
    } catch {
      return jsonError("Customer lookup failed", 500);
    }
  }

  const u = memoryStore.users.find((row) => row.id === ctx.params.customerId);
  if (!u) return jsonError("Customer not found", 404);

  return jsonOk({
    id: u.id,
    name: u.companyName || u.name || u.email,
    email: u.email,
    type: u.accountType,
    country: u.country || "—",
    joinDate: u.createdAt.slice(0, 10),
    status: "Active",
    totalShipments: 0,
    totalRevenueUsd: 0,
    shipments: [],
    tickets: []
  });
}
