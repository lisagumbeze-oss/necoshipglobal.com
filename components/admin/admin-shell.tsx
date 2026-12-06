"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { DemoDataBanner } from "@/components/dashboard/demo-banner";
import { ADMIN_DEMO_NOTICE } from "@/lib/demo/admin-fixtures";
import { Input, SearchField } from "@/components/design-system/ui";
import { NotificationPanel } from "@/components/admin/notification-panel";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { hasPermission, type Permission } from "@/lib/rbac";
import { Search, Shield, X } from "lucide-react";
import {
  AccountMenu,
  ShellBottomNav,
  ShellContent,
  ShellDrawerHeader,
  ShellFrame,
  ShellHeader,
  ShellMobileDrawer,
  ShellNavGroups,
  ShellSidebarBrand,
  type ShellNavGroup,
  type ShellNavItem
} from "@/components/shell/app-chrome";

type AdminNavItem = ShellNavItem & { permission?: Permission };

type AdminNavGroup = {
  title: string;
  items: AdminNavItem[];
};

const adminNavCatalog: AdminNavGroup[] = [
  {
    title: "Command centre",
    items: [
      { label: "Admin overview", href: "/admin/dashboard", exact: true, permission: "reporting.view" },
      { label: "Live operations map", href: "/admin/live-operations", permission: "shipments.view" },
      { label: "3D network globe", href: "/admin/globe", permission: "shipments.view" },
      { label: "Cost calculator", href: "/admin/calculator", permission: "pricing.view" },
      { label: "Ops assistant", href: "/admin/chat", permission: "shipments.view" },
      { label: "Mobile companion", href: "/admin/mobile", permission: "admin.access" },
      { label: "Reports & analytics", href: "/admin/reports", permission: "reporting.view" }
    ]
  },
  {
    title: "Logistics operations",
    items: [
      { label: "Ops shipments", href: "/admin/operations/shipments", permission: "shipments.view" },
      { label: "Ops exceptions", href: "/admin/operations/exceptions", permission: "shipments.view" },
      { label: "Ops activities", href: "/admin/operations/activities", permission: "shipments.view" },
      { label: "Ops reports", href: "/admin/operations/reports", permission: "reporting.view" },
      { label: "Dispatch queue", href: "/admin/dispatch/queue", permission: "dispatch.view" },
      { label: "Dispatch routes", href: "/admin/dispatch/routes", permission: "dispatch.view" },
      { label: "Fleet vehicles", href: "/admin/fleet/vehicles", permission: "fleet.view" },
      { label: "Fleet drivers", href: "/admin/fleet/drivers", permission: "fleet.view" },
      { label: "Warehouses", href: "/admin/warehouses", permission: "warehouse.view" },
      { label: "Deliveries", href: "/admin/deliveries", permission: "dispatch.view" }
    ]
  },
  {
    title: "Operational administration",
    items: [
      { label: "Shipments", href: "/admin/shipments", permission: "shipments.view" },
      { label: "Services", href: "/admin/services", permission: "shipments.view" },
      { label: "Locations", href: "/admin/locations", permission: "shipments.view" },
      { label: "Exceptions", href: "/admin/exceptions", permission: "shipments.view" },
      { label: "Warehouse (legacy)", href: "/admin/warehouse", permission: "warehouse.view" },
      { label: "Claims", href: "/admin/claims", permission: "support.manage" },
      { label: "Support desk", href: "/admin/support-desk", permission: "support.manage" }
    ]
  },
  {
    title: "Corporate management",
    items: [
      { label: "Customers", href: "/admin/customers", permission: "customers.view" },
      { label: "Organizations", href: "/admin/organizations", permission: "customers.view" },
      { label: "Staff directory", href: "/admin/staff", permission: "staff.view" },
      { label: "Role catalogue", href: "/admin/roles", permission: "staff.view" },
      { label: "Permissions matrix", href: "/admin/permissions", permission: "staff.view" },
      { label: "Shipping rates", href: "/admin/shipping-rates", permission: "pricing.view" },
      { label: "Rate approvals", href: "/admin/rate-approvals", permission: "pricing.manage" },
      { label: "Contracts", href: "/admin/contracts", permission: "pricing.view" },
      { label: "Content", href: "/admin/content", permission: "content.view" },
      { label: "Notifications", href: "/admin/notifications", permission: "admin.access" }
    ]
  },
  {
    title: "Financial administration",
    items: [
      { label: "Finance dashboard", href: "/admin/finance", permission: "finance.view" },
      { label: "Accounts receivable", href: "/admin/invoices", permission: "finance.view" },
      { label: "Payments", href: "/admin/payments", permission: "finance.view" },
      { label: "Credit accounts", href: "/admin/credit-accounts", permission: "finance.view" },
      { label: "Refunds", href: "/admin/refunds", permission: "finance.view" },
      { label: "Reconciliation", href: "/admin/reconciliation", permission: "finance.manage" }
    ]
  },
  {
    title: "System configuration",
    items: [
      { label: "Audit logs", href: "/admin/audit-logs", permission: "audit.view" },
      { label: "Settings", href: "/admin/settings", permission: "system.configure" },
      { label: "System logs", href: "/admin/system-logs", permission: "audit.view" },
      { label: "Staff & roles (legacy)", href: "/admin/staff-roles", permission: "staff.view" }
    ]
  }
];

function filterAdminNav(staffRole: string | null | undefined): ShellNavGroup[] {
  // Fail open for console entry: middleware already requires admin AppRole.
  // Missing staffRole → show overview only (API still enforces permissions).
  const role = staffRole ?? null;
  return adminNavCatalog
    .map((group) => ({
      title: group.title,
      items: group.items.filter((item) => {
        if (!item.permission) return true;
        if (!role) return item.permission === "reporting.view" || item.href === "/admin/dashboard";
        return hasPermission(role, item.permission);
      })
    }))
    .filter((group) => group.items.length > 0);
}

const bottomItems = [
  { label: "Home", href: "/admin/dashboard", exact: true },
  { label: "Dispatch", href: "/admin/dispatch/queue" },
  { label: "Fleet", href: "/admin/fleet/vehicles" },
  { label: "Finance", href: "/admin/finance" },
  { label: "Reports", href: "/admin/reports" }
];

export function AdminShell({
  children,
  previewMode = false
}: {
  children: React.ReactNode;
  previewMode?: boolean;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const { data: session } = useSession();
  const staffRole = session?.user?.staffRole ?? null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
      if (e.key === "Escape") setCommandOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const groups = useMemo(() => filterAdminNav(staffRole), [staffRole]);

  const sidebar = (
    <>
      <ShellSidebarBrand
        href="/admin/dashboard"
        dark
        eyebrow={
          <span className="inline-flex items-center gap-1.5 uppercase tracking-[0.14em]">
            <Shield size={12} aria-hidden />
            Super Administrator
          </span>
        }
        meta="Staff access only · No impersonation"
      >
        <BrandLogo variant="lockup-on-dark" size="sm" />
      </ShellSidebarBrand>
      <ShellNavGroups groups={groups} label="Super administrator" tone="dark" />
      <div className="border-t border-white/10 p-4 text-xs text-slate-400">
        Nav visibility uses trusted session role. API authorization remains mandatory.
      </div>
    </>
  );

  return (
    <ShellFrame
      breakClass="xl"
      sidebarWidthClass="xl:grid-cols-[280px_1fr]"
      sidebarClassName="border-slate-800 bg-brand-navy"
      sidebar={sidebar}
      bottomNav={<ShellBottomNav items={bottomItems} breakClass="xl" label="Mobile admin navigation" />}
    >
      <div className="min-w-0">
        <ShellHeader
          breakClass="xl"
          title="Administrator console"
          subtitle={previewMode ? "Development preview — not Production" : "Operational · corporate · financial · system"}
          onOpenNav={() => setMobileOpen(true)}
          actions={
            <>
              <div className="relative hidden min-w-[14rem] flex-1 md:block lg:max-w-sm">
                <SearchField
                  aria-label="Admin global search"
                  placeholder="Search (⌘K) — tracking, pages…"
                  onFocus={() => setCommandOpen(true)}
                  readOnly
                />
              </div>
              <ThemeToggle />
              <NotificationPanel />
              <AccountMenu
                label={session?.user?.name || session?.user?.email || "Staff"}
                description={staffRole ? String(staffRole) : "Administrator"}
                items={[
                  { href: "/admin/settings", label: "Settings" },
                  { href: "/admin/staff", label: "Staff directory" },
                  { href: "/admin/audit-logs", label: "Audit logs" },
                  { href: "/admin/notifications", label: "Notifications" }
                ]}
              />
            </>
          }
        />

        <ShellMobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} dark>
          <ShellDrawerHeader onClose={() => setMobileOpen(false)} dark>
            <BrandLogo variant="lockup-on-dark" size="sm" />
          </ShellDrawerHeader>
          <ShellNavGroups
            groups={groups}
            label="Administrator mobile navigation"
            tone="dark"
            onNavigate={() => setMobileOpen(false)}
          />
        </ShellMobileDrawer>

        <ShellContent className="md:px-5">
          <DemoDataBanner notice={ADMIN_DEMO_NOTICE} />
          {children}
        </ShellContent>
      </div>

      {commandOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-20"
          role="dialog"
          aria-modal="true"
          aria-label="Quick command search"
          onClick={() => setCommandOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-card border border-ns-border bg-white p-4 shadow-overlay"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-ns-border pb-3">
              <Search size={16} className="text-slate-400" />
              <Input
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Type a tracking number or admin section…"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && commandQuery.trim()) {
                    setCommandOpen(false);
                    router.push(`/admin/shipments/${encodeURIComponent(commandQuery.trim())}` as never);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="rounded-input p-1 text-slate-500 hover:bg-slate-100"
                aria-label="Close quick search"
              >
                <X size={16} />
              </button>
            </div>
            <div className="mt-3 max-h-64 space-y-1 overflow-y-auto text-sm">
              {groups
                .flatMap((g) => g.items)
                .filter((item) =>
                  !commandQuery.trim() ||
                  item.label.toLowerCase().includes(commandQuery.trim().toLowerCase())
                )
                .slice(0, 8)
                .map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      router.push(item.href as never);
                    }}
                    className="flex w-full items-center justify-between rounded-input px-3 py-2 text-left text-brand-navy hover:bg-slate-100"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-slate-400">{item.href}</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      ) : null}
    </ShellFrame>
  );
}
