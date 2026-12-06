"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Badge, Card, EmptyState } from "@/components/design-system";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";
import { hasPermission, type StaffRole } from "@/lib/rbac";
import {
  STAFF_ROLE_DESCRIPTIONS,
  STAFF_ROLE_LABELS,
  deniedPermissionsForRole,
  grantedPermissionsForRole,
  roleConsoleAccess
} from "@/lib/rbac-matrix";

type StaffPayload = {
  staff: Array<{
    id: string;
    name: string;
    email: string;
    phone: string;
    department: string;
    roleId: StaffRole;
    roleLabel: string;
    lastLogin: string;
    status: string;
  }>;
  activity: Array<{
    id: string;
    staffName: string;
    action: string;
    createdAt: string;
  }>;
};

export default function AdminStaffDetailPage() {
  const params = useParams<{ staffId: string }>();
  const { data: session } = useSession();
  const sessionRole = session?.user?.staffRole ?? null;
  const canView = !sessionRole || hasPermission(sessionRole, "staff.view");

  const [payload, setPayload] = useState<StaffPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!canView) return;
    let active = true;
    apiFetch<StaffPayload>("/api/admin/staff").then((res) => {
      if (!active) return;
      if (res.ok) setPayload(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [canView]);

  if (!canView) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-6">
        <DashboardPageHeader title="Staff profile" description="staff.view permission required." />
        <EmptyState title="Access restricted" description="Your session role does not include staff.view." />
      </section>
    );
  }

  if (loading) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-4">
        <DashboardPageHeader title="Staff profile" description="Loading staff record…" />
      </section>
    );
  }

  const staff = payload?.staff.find((s) => s.id === params.staffId) ?? null;

  if (!staff) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-4">
        <DashboardPageHeader title="Staff profile not found" />
        <EmptyState
          title="No matching staff record"
          description="No database staff user matches this identifier."
          action={
            <Link href={"/admin/staff" as never} className="text-sm font-semibold text-brand-navy hover:underline">
              Back to staff
            </Link>
          }
        />
      </section>
    );
  }

  const grants = grantedPermissionsForRole(staff.roleId);
  const denied = deniedPermissionsForRole(staff.roleId);
  const activity = (payload?.activity ?? []).filter(
    (a) => a.staffName === staff.name || a.staffName === staff.email
  );

  return (
    <section className="mx-auto max-w-ns-xl space-y-6">
      <DashboardPageHeader
        title={staff.name}
        description={`${staff.email} · Staff profile`}
        actions={
          <Link href={"/admin/staff" as never} className="text-sm font-semibold text-brand-navy hover:underline">
            Back to directory
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-2 text-sm">
          <h2 className="ns-card-title">Personnel</h2>
          <p>Department: {staff.department}</p>
          <p>Email: {staff.email}</p>
          <p>Phone: {staff.phone}</p>
          <p>
            Account: <Badge tone="success">{staff.status}</Badge>
          </p>
          <p>Last updated: {new Date(staff.lastLogin).toLocaleString()}</p>
        </Card>

        <Card className="space-y-2 text-sm">
          <h2 className="ns-card-title">Assigned role</h2>
          <p>
            <Badge tone="info">
              {STAFF_ROLE_LABELS[staff.roleId] ?? staff.roleLabel} ({staff.roleId})
            </Badge>
          </p>
          <p>
            Admin console:{" "}
            <Badge tone={roleConsoleAccess(staff.roleId) ? "success" : "danger"}>
              {roleConsoleAccess(staff.roleId) ? "Allowed" : "Denied"}
            </Badge>
          </p>
          <p className="text-slate-600">{STAFF_ROLE_DESCRIPTIONS[staff.roleId]}</p>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-2">
          <h2 className="ns-card-title">Granted permissions ({grants.length})</h2>
          <ul className="flex flex-wrap gap-1.5">
            {grants.length === 0 ? (
              <li className="text-sm text-slate-500">None.</li>
            ) : (
              grants.map((p) => (
                <li key={p}>
                  <Badge tone="success">{p}</Badge>
                </li>
              ))
            )}
          </ul>
        </Card>
        <Card className="space-y-2">
          <h2 className="ns-card-title">Denied permissions ({denied.length})</h2>
          <ul className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto">
            {denied.map((p) => (
              <li key={p}>
                <Badge tone="danger">{p}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="space-y-3">
        <h2 className="ns-card-title">Audit activity</h2>
        {activity.length === 0 ? (
          <p className="text-sm text-slate-500">No audit log events recorded for this staff member.</p>
        ) : (
          <ul className="divide-y divide-ns-border text-sm">
            {activity.map((a) => (
              <li key={a.id} className="py-2">
                <p className="font-medium text-brand-navy">{a.action}</p>
                <p className="ns-meta">{new Date(a.createdAt).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}
