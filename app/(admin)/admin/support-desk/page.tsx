"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge, Card, Input } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

type TicketRow = {
  id: string;
  customer: string;
  assignee: string;
  subject: string;
  shipmentId: string | null;
  status: string;
  createdAt: string;
  lastReplyAt: string;
  priority: number;
  messages: Array<{ id: string; body: string; createdAt: string }>;
};

export default function AdminSupportDeskPage() {
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<TicketRow[]>("/api/tickets").then((res) => {
      if (!active) return;
      if (res.ok && Array.isArray(res.data)) {
        setTickets(res.data);
        if (res.data[0]?.id) setSelected(res.data[0].id);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return tickets;
    return tickets.filter((t) =>
      [t.id, t.customer, t.subject, t.status, t.shipmentId ?? ""].some((v) =>
        v.toLowerCase().includes(query)
      )
    );
  }, [tickets, q]);

  const detail = rows.find((t) => t.id === selected) ?? rows[0];

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <DashboardPageHeader
        title="Customer support desk"
        description="Live customer support tickets and shipment enquiries from the database."
        actions={
          <Link href={"/admin/support" as never} className="text-sm font-semibold text-brand-navy hover:underline">
            Support tools
          </Link>
        }
      />

      <Card>
        <label className="text-xs font-semibold uppercase text-slate-500" htmlFor="sup-q">
          Search tickets
        </label>
        <Input
          id="sup-q"
          className="mt-1"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ticket ID, customer, subject…"
        />
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="overflow-x-auto p-0">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Ticket</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    Loading support tickets…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No support tickets recorded in the database.
                  </td>
                </tr>
              ) : (
                rows.map((t) => (
                  <tr
                    key={t.id}
                    className={`cursor-pointer border-b border-slate-100 ${selected === t.id ? "bg-slate-50" : ""}`}
                    onClick={() => setSelected(t.id)}
                  >
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-navy">{t.id}</td>
                    <td className="px-4 py-3">{t.customer}</td>
                    <td className="px-4 py-3">{t.subject}</td>
                    <td className="px-4 py-3">
                      <Badge tone={t.priority <= 1 ? "danger" : "default"}>
                        {t.priority <= 1 ? "High" : t.priority === 2 ? "Normal" : "Low"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">{t.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>

        {detail ? (
          <Card className="h-fit space-y-3 text-sm">
            <h2 className="font-semibold text-brand-navy">Ticket review</h2>
            <p className="font-mono font-semibold">{detail.id}</p>
            <p>Subject: {detail.subject}</p>
            <p>Customer: {detail.customer}</p>
            <p>Assignee: {detail.assignee}</p>
            {detail.shipmentId ? <p>Shipment: {detail.shipmentId}</p> : null}
            <p>Submitted: {new Date(detail.createdAt).toLocaleString()}</p>
            {detail.messages.length > 0 ? (
              <ul className="space-y-2 border-t border-slate-100 pt-2">
                {detail.messages.map((m) => (
                  <li key={m.id} className="rounded-md bg-slate-50 p-2 text-xs text-slate-700">
                    <p>{m.body}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{new Date(m.createdAt).toLocaleString()}</p>
                  </li>
                ))}
              </ul>
            ) : null}
          </Card>
        ) : null}
      </div>
    </section>
  );
}
