"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Badge,
  Card,
  DataTable,
  EmptyState,
  FilterBar,
  Input,
  type DataTableColumn
} from "@/components/design-system";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";
import { hasPermission } from "@/lib/rbac";
import { STAFF_ROLE_LABELS, grantedPermissionsForRole } from "@/lib/rbac-matrix";

type StaffRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  roleId: string;
  roleLabel: string;
  lastLogin: string;
  status: string;
};

type StaffApiPayload = {
  staff: StaffRow[];
};

export default function AdminStaffPage() {
  const { data: session } = useSession();
  const staffRole = session?.user?.staffRole ?? null;
  const canView = !staffRole || hasPermission(staffRole, "staff.view");

  const [staffData, setStaffData] = useState<StaffRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [department, setDepartment] = useState("All");
  const [account, setAccount] = useState("All");

  useEffect(() => {
    if (!canView) return;
    let active = true;
    apiFetch<StaffApiPayload>("/api/admin/staff").then((res) => {
      if (!active) return;
      if (res.ok) setStaffData(res.data.staff ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [canView]);

  const departments = useMemo(
    () => ["All", ...Array.from(new Set(staffData.map((s) => s.department))).sort()],
    [staffData]
  );

  const rows = useMemo(() => {
    return staffData.filter((s) => {
      if (department !== "All" && s.department !== department) return false;
      if (account !== "All" && s.status !== account) return false;
      const query = q.trim().toLowerCase();
      if (!query) return true;
      return [s.id, s.name, s.department, s.roleLabel, s.email].some((v) =>
        v.toLowerCase().includes(query)
      );
    });
  }, [staffData, q, department, account]);

  const columns: DataTableColumn<StaffRow>[] = [
    {
      id: "name",
      header: "Staff",
      cell: (s) => (
        <div>
          <p className="font-semibold text-brand-navy">{s.name}</p>
          <p className="ns-meta">{s.email}</p>
          <p className="ns-meta">{s.phone}</p>
        </div>
      )
    },
    {
      id: "department",
      header: "Department",
      cell: (s) => s.department
    },
    {
      id: "role",
      header: "Assigned role",
      cell: (s) => (
        <Badge tone="info">
          {STAFF_ROLE_LABELS[s.roleId as keyof typeof STAFF_ROLE_LABELS] ?? s.roleLabel} · {s.roleId}
        </Badge>
      )
    },
    {
      id: "status",
      header: "Account",
      cell: (s) => <Badge tone={s.status === "Active" ? "success" : "warning"}>{s.status}</Badge>
    },
    {
      id: "lastLogin",
      header: "Updated",
      cell: (s) => <span className="ns-meta">{new Date(s.lastLogin).toLocaleDateString()}</span>
    },
    {
      id: "actions",
      header: "Profile",
      cell: (s) =>
        canView ? (
          <Link href={`/admin/staff/${s.id}` as never} className="text-sm font-semibold text-brand-navy hover:underline">
            Open
          </Link>
        ) : (
          <span className="ns-meta">Restricted</span>
        )
    }
  ];

  if (!canView) {
    return (
      <section className="mx-auto max-w-ns-xl space-y-6">
        <DashboardPageHeader title="Staff directory" description="staff.view permission required." />
        <EmptyState
          title="Access restricted"
          description="Your session role does not include staff.view."
        />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-ns-xl space-y-6">
      <DashboardPageHeader
        title="User & staff management"
        description="Live directory of staff accounts and RBAC roles from the database."
      />

      <FilterBar>
        <div className="min-w-[12rem] flex-1">
          <label className="ns-meta uppercase" htmlFor="staff-q">
            Search
          </label>
          <Input
            id="staff-q"
            className="mt-1"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name, department, role, email…"
          />
        </div>
        <div>
          <label className="ns-meta uppercase" htmlFor="staff-dept">
            Department
          </label>
          <select
            id="staff-dept"
            className="mt-1 h-11 rounded-input border border-ns-border bg-white px-3 text-sm"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            {departments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="ns-meta uppercase" htmlFor="staff-account">
            Account status
          </label>
          <select
            id="staff-account"
            className="mt-1 h-11 rounded-input border border-ns-border bg-white px-3 text-sm"
            value={account}
            onChange={(e) => setAccount(e.target.value)}
          >
            <option>All</option>
            <option>Active</option>
          </select>
        </div>
      </FilterBar>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(s) => s.id}
        empty={loading ? "Loading staff records…" : "No staff records match the current filters."}
      />

      <Card className="space-y-2 text-sm text-slate-600">
        <h2 className="ns-card-title">Persisted role reference</h2>
        <p>
          Operations Manager (<code className="font-mono text-xs">OPS_MANAGER</code>):{" "}
          {grantedPermissionsForRole("OPS_MANAGER").join(", ")}.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={"/admin/roles" as never} className="font-semibold text-brand-navy hover:underline">
            Role catalogue
          </Link>
          <Link href={"/admin/permissions" as never} className="font-semibold text-brand-navy hover:underline">
            Permission matrix
          </Link>
        </div>
      </Card>
    </section>
  );
}
