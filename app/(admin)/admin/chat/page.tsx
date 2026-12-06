"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, User } from "lucide-react";
import { Button, Card, Input } from "@/components/design-system/ui";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { apiFetch } from "@/lib/client-api";

interface ChatMessage {
  id: string;
  role: "user" | "bot";
  content: string;
  timestamp: string;
}

const QUICK_REPLIES = [
  "Show active exceptions",
  "List recent live shipments",
  "Check volumetric rate formula",
  "Where are our global hubs?"
];

export default function AdminChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "bot",
      content:
        "Hello! I'm the NecoShip Ops Assistant. Ask me about live shipments, exceptions, tracking IDs, or volumetric pricing.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text = input) => {
    const query = text.trim();
    if (!query || typing) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, role: "user", content: query, timestamp: nowLabel }
    ]);
    setInput("");
    setTyping(true);

    let reply =
      "I can inspect live shipments, check exception queues, look up a tracking number (e.g. NS-...), or explain volumetric weight calculations.";
    const lower = query.toLowerCase();

    const trkMatch = query.match(/NS[A-Z0-9-]{4,}/i);
    if (trkMatch) {
      const res = await apiFetch<{ trackingNumber: string; status: string; origin?: string; destination?: string; currentLocation?: string }>(
        `/api/admin/shipments/${encodeURIComponent(trkMatch[0])}`
      );
      if (res.ok) {
        reply = `Found **${res.data.trackingNumber}** (${res.data.status.replaceAll("_", " ")}). Lane: ${res.data.origin ?? "—"} → ${res.data.destination ?? "—"}. Current location: ${res.data.currentLocation || "Not logged yet"}.`;
      } else {
        reply = `No live record matched ${trkMatch[0]}. Try checking the Global Shipment Register under /admin/shipments.`;
      }
    } else if (lower.includes("exception") || lower.includes("hold")) {
      const res = await apiFetch<Array<{ trackingNumber: string; status: string; origin: string; destination: string }>>(
        "/api/admin/shipments?exceptionOnly=true"
      );
      if (res.ok && res.data.length > 0) {
        const list = res.data
          .slice(0, 5)
          .map((s) => `• ${s.trackingNumber} (${s.status}): ${s.origin} → ${s.destination}`)
          .join("\n");
        reply = `Active hold/exception shipments (${res.data.length}):\n\n${list}`;
      } else {
        reply = "There are currently 0 active exceptions in the live shipment store.";
      }
    } else if (lower.includes("recent") || lower.includes("shipment") || lower.includes("list")) {
      const res = await apiFetch<Array<{ trackingNumber: string; status: string; origin: string; destination: string }>>(
        "/api/admin/shipments"
      );
      if (res.ok && res.data.length > 0) {
        const list = res.data
          .slice(0, 5)
          .map((s) => `• ${s.trackingNumber} — ${s.status} (${s.origin} → ${s.destination})`)
          .join("\n");
        reply = `Latest shipments (${res.data.length} total):\n\n${list}`;
      } else {
        reply = "No live shipments found yet. Use /admin/shipments/create to book one.";
      }
    } else if (lower.includes("volumetric") || lower.includes("cost") || lower.includes("rate")) {
      reply =
        "Chargeable weight uses max(actual kg, (L × W × H cm) / 5000). Use /admin/calculator to compare NecoShip, DHL, FedEx, and Maersk side-by-side.";
    } else if (lower.includes("hub") || lower.includes("location")) {
      reply =
        "Primary gateway hubs are Los Angeles (LAX), Chicago (ORD), Frankfurt (FRA), Dubai (DXB), and Singapore (SIN) — inspect them on /admin/globe or /locations.";
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-b`,
        role: "bot",
        content: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    ]);
    setTyping(false);
  };

  return (
    <section className="mx-auto max-w-4xl space-y-4">
      <DashboardPageHeader
        title="Ops Assistant"
        description="Query live shipments, exception queues, and routing tools from one workspace."
      />

      <Card className="flex h-[65vh] min-h-[420px] flex-col overflow-hidden p-0">
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {messages.map((m) => (
            <div key={m.id} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  m.role === "bot"
                    ? "bg-brand-navy text-brand-yellow"
                    : "bg-brand-yellow text-brand-navy"
                }`}
              >
                {m.role === "bot" ? <Bot size={16} /> : <User size={16} />}
              </div>
              <div
                className={`max-w-[80%] rounded-card px-3.5 py-2.5 text-sm ${
                  m.role === "bot"
                    ? "border border-ns-border bg-slate-50 text-brand-navy"
                    : "bg-brand-navy text-white"
                }`}
              >
                <p className="whitespace-pre-line">{m.content}</p>
                <span className="mt-1 block text-[10px] opacity-65">{m.timestamp}</span>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <div className="flex flex-wrap gap-2 border-t border-ns-border px-4 py-2.5">
          {QUICK_REPLIES.map((qr) => (
            <button
              key={qr}
              type="button"
              onClick={() => void sendMessage(qr)}
              className="rounded-full border border-ns-border bg-slate-50 px-3 py-1 text-xs font-medium text-brand-navy hover:bg-brand-yellow/25"
            >
              {qr}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 border-t border-ns-border p-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void sendMessage();
            }}
            placeholder="Ask about a tracking number, exceptions, or rates…"
          />
          <Button type="button" onClick={() => void sendMessage()} disabled={!input.trim() || typing}>
            <Send size={15} />
          </Button>
        </div>
      </Card>
    </section>
  );
}
