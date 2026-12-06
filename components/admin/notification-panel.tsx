"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Check, CheckCheck, Info, X } from "lucide-react";
import { apiFetch } from "@/lib/client-api";

type NotificationItem = {
  id: string;
  category: string;
  title: string;
  message: string;
  href?: string;
  read: boolean;
  createdAt: string;
};

export function NotificationPanel() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);

  const load = useCallback(async () => {
    const res = await apiFetch<NotificationItem[]>("/api/notifications");
    if (res.ok && Array.isArray(res.data)) {
      setItems(res.data);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const unread = items.filter((i) => !i.read).length;

  const markRead = async (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await apiFetch("/api/notifications", {
      method: "PATCH",
      body: JSON.stringify({ id })
    });
  };

  const markAllRead = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    await apiFetch("/api/notifications", {
      method: "PATCH",
      body: JSON.stringify({ markAllRead: true })
    });
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) void load();
        }}
        className="focus-ring relative inline-flex h-touch w-touch items-center justify-center rounded-input border border-ns-border text-slate-600 hover:bg-brand-surface-muted dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        aria-label="System notifications"
        aria-expanded={open}
      >
        <Bell size={16} aria-hidden />
        {unread > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-2 flex max-h-[440px] w-80 flex-col overflow-hidden rounded-card border border-ns-border bg-white shadow-overlay dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-ns-border px-4 py-3 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <Bell size={15} className="text-brand-navy dark:text-brand-yellow" />
                <span className="text-sm font-semibold text-brand-navy dark:text-white">
                  Notifications
                </span>
                {unread > 0 ? (
                  <span className="rounded-full bg-brand-navy px-1.5 py-0.5 text-[10px] font-semibold text-white dark:bg-brand-yellow dark:text-brand-navy">
                    {unread}
                  </span>
                ) : null}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={markAllRead}
                  title="Mark all read"
                  className="focus-ring rounded-input p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <CheckCheck size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close notifications"
                  className="focus-ring rounded-input p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {items.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No notifications yet.
                </div>
              ) : (
                items.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => void markRead(n.id)}
                    className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition ${
                      n.read ? "opacity-75" : "bg-brand-yellow/10"
                    } hover:bg-slate-50 dark:hover:bg-slate-800`}
                  >
                    <div className="mt-0.5 rounded-input bg-slate-100 p-1.5 text-brand-navy dark:bg-slate-800 dark:text-brand-yellow">
                      {n.read ? <Check size={13} /> : <Info size={13} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-brand-navy dark:text-white">
                        {n.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        {n.message}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        {new Date(n.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>

            <Link
              href={"/admin/notifications" as never}
              onClick={() => setOpen(false)}
              className="border-t border-ns-border bg-slate-50 px-4 py-2.5 text-center text-xs font-semibold text-brand-navy hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-brand-yellow"
            >
              Manage email templates
            </Link>
          </div>
        </>
      ) : null}
    </div>
  );
}
