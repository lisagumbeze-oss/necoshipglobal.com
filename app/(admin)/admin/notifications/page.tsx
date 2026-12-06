"use client";

import { useEffect, useState } from "react";
import { Badge, Button, Card, Input } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";
import { useToast } from "@/components/feedback/toast-provider";

const TEMPLATES = [
  { id: "customer-created", channel: "Email", category: "Shipment", name: "Customer · Booking Confirmed", status: "Active" },
  { id: "customer-hold", channel: "Email", category: "Shipment", name: "Customer · On Hold Alert", status: "Active" },
  { id: "admin-exception", channel: "Email", category: "Operations", name: "Admin · Exception Escalation", status: "Active" },
  { id: "contact-confirmation", channel: "Email", category: "Support", name: "Contact · Inquiry Confirmation", status: "Active" },
  { id: "system-failure", channel: "Email", category: "System", name: "System · Delivery Failure Alert", status: "Active" }
] as const;

export default function AdminNotificationsPage() {
  const { pushToast } = useToast();
  const [selected, setSelected] = useState<string>(TEMPLATES[0].id);
  const [preview, setPreview] = useState<{ subject: string; html: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void apiFetch<{ subject: string; html: string }>(
      `/api/admin/notifications/preview?template=${encodeURIComponent(selected)}`
    ).then((res) => {
      if (cancelled) return;
      setLoading(false);
      if (res.ok) setPreview(res.data);
    });
    return () => {
      cancelled = true;
    };
  }, [selected]);

  const sendTest = async () => {
    if (!testEmail.trim() || sending) return;
    setSending(true);
    const res = await apiFetch<{ ok: boolean; provider: string }>(
      "/api/admin/notifications/preview",
      {
        method: "POST",
        body: JSON.stringify({ template: selected, to: testEmail.trim() })
      }
    );
    setSending(false);
    if (!res.ok) {
      pushToast({ title: "Test send failed", message: res.error, tone: "error" });
      return;
    }
    pushToast({
      title: "Test email dispatched",
      message: `Provider: ${res.data.provider}`,
      tone: "success"
    });
  };

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <DashboardPageHeader
        title="Notification templates"
        description="React Email transactional templates with live HTML previews and test dispatch."
      />

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="h-fit overflow-x-auto p-0">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Template</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {TEMPLATES.map((t) => (
                <tr
                  key={t.id}
                  className={`cursor-pointer border-b border-slate-100 last:border-0 ${
                    selected === t.id ? "bg-brand-yellow/15" : "hover:bg-slate-50"
                  }`}
                  onClick={() => setSelected(t.id)}
                >
                  <td className="px-4 py-3">{t.channel}</td>
                  <td className="px-4 py-3">{t.category}</td>
                  <td className="px-4 py-3 font-medium text-brand-navy">{t.name}</td>
                  <td className="px-4 py-3">
                    <Badge tone="success">{t.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card className="space-y-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold text-brand-navy">Live template preview</h2>
              <p className="text-xs text-slate-500">
                Subject: {preview?.subject ?? (loading ? "Rendering…" : "—")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="email"
                placeholder="test@company.com"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                className="h-9 w-48"
              />
              <Button type="button" onClick={sendTest} disabled={sending || !testEmail.trim()}>
                {sending ? "Sending…" : "Send test"}
              </Button>
            </div>
          </div>

          {preview?.html ? (
            <iframe
              title="React Email template preview"
              srcDoc={preview.html}
              className="h-[480px] w-full rounded-input border border-slate-200 bg-slate-950"
            />
          ) : (
            <div className="flex h-[320px] items-center justify-center rounded-input border border-slate-200 bg-slate-50 text-xs text-slate-500">
              {loading ? "Rendering React Email HTML…" : "Select a template to preview."}
            </div>
          )}
        </Card>
      </div>
    </section>
  );
}
