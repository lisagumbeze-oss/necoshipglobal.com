"use client";

import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { Button, Input } from "@/components/design-system/ui";
import { BRAND } from "@/lib/brand";
import { apiFetch } from "@/lib/client-api";
import { openSmartsuppChat } from "@/components/public/floating-actions";

export function LiveChatWidget() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleToggle = () => {
    if (!open && openSmartsuppChat()) {
      return;
    }
    setOpen((v) => !v);
  };

  const handleSend = async () => {
    if (!message.trim() || sending) return;
    setSending(true);
    const res = await apiFetch("/api/contact", {
      method: "POST",
      body: JSON.stringify({
        name: "Live Chat Visitor",
        email: email.trim() || BRAND.supportEmail,
        issueType: "Live chat",
        message: message.trim()
      })
    });
    setSending(false);
    if (res.ok) {
      setSent(true);
      setMessage("");
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 md:bottom-6 md:right-6">
      {open ? (
        <div
          id="live-chat-panel"
          className="surface-card w-[min(100vw-2rem,320px)] space-y-3 border border-slate-200 p-4 shadow-layered dark:border-slate-700 dark:bg-slate-900"
          role="dialog"
          aria-label="Live chat"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-yellow text-sm font-bold text-brand-navy">
                SK
              </div>
              <div>
                <p className="text-sm font-semibold text-brand-navy dark:text-white">Sam Kim</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{BRAND.name} Support</p>
              </div>
            </div>
            <button
              type="button"
              className="focus-ring rounded-input p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </div>

          {sent ? (
            <div className="rounded-input border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              Message received! Our desk will follow up by email shortly.
            </div>
          ) : (
            <>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Hi — ask about tracking, customs, or billing and we&apos;ll route you to the right specialist.
              </p>
              <Input
                type="email"
                placeholder="Your email for reply"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <textarea
                className="focus-ring min-h-[72px] w-full rounded-input border border-slate-300 p-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                placeholder="Type your message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <Button className="w-full" type="button" onClick={handleSend} disabled={sending || !message.trim()}>
                {sending ? "Sending…" : "Send"}
              </Button>
            </>
          )}
        </div>
      ) : null}
      <button
        type="button"
        onClick={handleToggle}
        className="focus-ring flex items-center gap-2 rounded-full bg-brand-yellow px-4 py-3 text-sm font-semibold text-brand-navy shadow-layered hover:brightness-95"
        aria-expanded={open}
        aria-controls="live-chat-panel"
      >
        <MessageCircle size={18} aria-hidden />
        {open ? "Close" : "Live chat"}
      </button>
    </div>
  );
}
