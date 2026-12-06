import { jsonOk, requirePermission } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { ALL_PERMISSIONS, STAFF_ROLE_LABELS } from "@/lib/rbac-matrix";
import { permissionsForRole, type StaffRole } from "@/lib/rbac";
import { memoryStore } from "@/lib/repository/memory-store";

const STAFF_ROLES: StaffRole[] = [
  "ADMIN",
  "OPS_MANAGER",
  "FINANCE",
  "SUPPORT_AGENT",
  "CUSTOMS_OFFICER"
];

export async function GET() {
  const { error } = await requirePermission("staff.view");
  if (error) return error;

  const roles = STAFF_ROLES.map((roleId) => {
    const granted = new Set(permissionsForRole(roleId));
    return {
      id: roleId,
      name: STAFF_ROLE_LABELS[roleId],
      permissions: Object.fromEntries(ALL_PERMISSIONS.map((p) => [p, granted.has(p)]))
    };
  });

  if (isDatabaseConfigured()) {
    try {
      const [users, logs] = await Promise.all([
        prisma.user.findMany({
          where: { role: { in: STAFF_ROLES as never } },
          orderBy: { createdAt: "desc" },
          include: { staffProfile: true }
        }),
        prisma.auditLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 20,
          include: { user: { select: { name: true, email: true } } }
        })
      ]);

      const staff = users.map((u) => ({
        id: u.id,
        name: u.name || u.email,
        email: u.email,
        phone: u.phone || "—",
        department: u.staffProfile?.department || "Operations",
        roleId: u.role,
        roleLabel: STAFF_ROLE_LABELS[u.role as StaffRole] ?? u.role,
        lastLogin: u.updatedAt.toISOString(),
        status: "Active" as const
      }));

      const activity = logs.map((l) => ({
        id: l.id,
        staffName: l.user?.name || l.user?.email || "System",
        action: l.action,
        createdAt: l.createdAt.toISOString()
      }));

      return jsonOk({ staff, roles, activity });
    } catch {
      /* fallback below */
    }
  }

  const staff = memoryStore.users
    .filter((u) => STAFF_ROLES.includes(u.role as StaffRole))
    .map((u) => ({
      id: u.id,
      name: u.name || u.email,
      email: u.email,
      phone: u.phone || "—",
      department: "Operations",
      roleId: u.role,
      roleLabel: STAFF_ROLE_LABELS[u.role as StaffRole] ?? u.role,
      lastLogin: u.updatedAt,
      status: "Active" as const
    }));

  return jsonOk({ staff, roles, activity: [] });
}
