import { jsonOk, requirePermission } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { memoryStore } from "@/lib/repository/memory-store";

export async function GET(request: Request) {
  const { error } = await requirePermission("customers.view");
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const resource = searchParams.get("resource");
  const orgId = searchParams.get("id");

  if (resource === "organizations") {
    if (!isDatabaseConfigured()) {
      return jsonOk(orgId ? null : []);
    }
    try {
      if (orgId) {
        const org = await prisma.organization.findUnique({
          where: { id: orgId },
          include: {
            members: {
              include: {
                user: { select: { id: true, name: true, email: true } }
              }
            },
            shipments: {
              orderBy: { createdAt: "desc" },
              select: {
                trackingNumber: true,
                origin: true,
                destination: true,
                status: true,
                amountCents: true,
                serviceType: true,
                createdAt: true
              }
            }
          }
        });
        return jsonOk(org);
      }

      const orgs = await prisma.organization.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { members: true, shipments: true } },
          shipments: { select: { amountCents: true } }
        }
      });
      return jsonOk(
        orgs.map((o) => ({
          id: o.id,
          name: o.name,
          accountType: o.accountType,
          billingEmail: o.billingEmail ?? "—",
          creditLimitUsd: o.creditLimitCents != null ? Math.round(o.creditLimitCents / 100) : null,
          memberCount: o._count.members,
          shipmentCount: o._count.shipments,
          totalRevenueUsd: Math.round(o.shipments.reduce((sum, s) => sum + (s.amountCents ?? 0), 0) / 100),
          createdAt: o.createdAt.toISOString().slice(0, 10)
        }))
      );
    } catch {
      return jsonOk(orgId ? null : []);
    }
  }

  const q = (searchParams.get("q") ?? "").toLowerCase();
  const type = searchParams.get("type");
  const status = searchParams.get("status");

  let rows: Array<{
    id: string;
    name: string;
    type: "Individual" | "Business" | "Enterprise";
    country: string;
    joinDate: string;
    status: "Active" | "Suspended";
    totalShipments: number;
    totalRevenueUsd: number;
    creditLimitUsd?: number;
    email?: string;
  }> = [];

  if (isDatabaseConfigured()) {
    try {
      const users = await prisma.user.findMany({
        where: { role: "CUSTOMER" },
        orderBy: { createdAt: "desc" },
        include: {
          shipments: { select: { amountCents: true } }
        }
      });
      rows = users.map((u) => ({
        id: u.id,
        name: u.companyName || u.name || u.email,
        type:
          u.accountType === "ENTERPRISE"
            ? "Enterprise"
            : u.accountType === "BUSINESS"
              ? "Business"
              : "Individual",
        country: u.country || "—",
        joinDate: u.createdAt.toISOString().slice(0, 10),
        status: "Active",
        totalShipments: u.shipments.length,
        totalRevenueUsd: Math.round(
          u.shipments.reduce((sum, s) => sum + (s.amountCents ?? 0), 0) / 100
        ),
        creditLimitUsd: u.creditLimitCents != null ? Math.round(u.creditLimitCents / 100) : undefined,
        email: u.email
      }));
    } catch {
      rows = [];
    }
  } else {
    rows = memoryStore.users
      .filter((u) => u.role === "CUSTOMER")
      .map((u) => ({
        id: u.id,
        name: u.companyName || u.name || u.email,
        type: (u.accountType === "ENTERPRISE"
          ? "Enterprise"
          : u.accountType === "BUSINESS"
            ? "Business"
            : "Individual") as "Individual" | "Business" | "Enterprise",
        country: u.country || "—",
        joinDate: u.createdAt.slice(0, 10),
        status: "Active" as const,
        totalShipments: 0,
        totalRevenueUsd: 0,
        creditLimitUsd: u.creditLimitCents != null ? Math.round(u.creditLimitCents / 100) : undefined,
        email: u.email
      }));
  }

  if (q) rows = rows.filter((c) => `${c.id} ${c.name} ${c.country} ${c.email ?? ""}`.toLowerCase().includes(q));
  if (type && type !== "All") rows = rows.filter((c) => c.type === type);
  if (status && status !== "All") rows = rows.filter((c) => c.status === status);

  return jsonOk(rows);
}
