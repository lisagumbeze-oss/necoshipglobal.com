import { jsonOk, requirePermission } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { memoryStore } from "@/lib/repository/memory-store";

export async function GET(request: Request) {
  const { error } = await requirePermission("finance.view");
  if (error) return error;

  const status = new URL(request.url).searchParams.get("status");

  if (isDatabaseConfigured()) {
    try {
      const [dbInvoices, dbPayments, dbCarrierInvoices] = await Promise.all([
        prisma.invoice.findMany({
          orderBy: { createdAt: "desc" },
          include: { user: { select: { name: true, companyName: true, email: true } } }
        }),
        prisma.payment.findMany({
          orderBy: { createdAt: "desc" },
          include: { user: { select: { name: true, companyName: true, email: true } } }
        }),
        prisma.carrierInvoice.findMany({ orderBy: { createdAt: "desc" } })
      ]);

      let invoices = dbInvoices.map((i) => ({
        id: i.number,
        customer: i.user.companyName || i.user.name || i.user.email,
        userId: i.userId,
        amount: i.amountCents / 100,
        currency: i.currency,
        dueAt: i.dueAt ? i.dueAt.toISOString().slice(0, 10) : "—",
        status:
          i.status === "PAID"
            ? "Paid"
            : i.status === "OVERDUE"
              ? "Overdue"
              : i.status === "DUE"
                ? "Due"
                : i.status
      }));

      if (status && status !== "All") {
        invoices = invoices.filter((i) => i.status.toLowerCase().includes(status.toLowerCase()));
      }

      const payments = dbPayments.map((p) => ({
        id: p.id,
        customer: p.user.companyName || p.user.name || p.user.email,
        amountUsd: p.amountCents / 100,
        currency: p.currency,
        method: p.method,
        status: p.status,
        createdAt: p.createdAt.toISOString()
      }));

      const carrierInvoices = dbCarrierInvoices.map((c) => ({
        id: c.id,
        carrier: c.carrier,
        invoiceNumber: c.invoiceNumber,
        amountUsd: c.amountCents / 100,
        matched: c.matched,
        varianceUsd: (c.varianceCents ?? 0) / 100
      }));

      return jsonOk({ invoices, payments, carrierInvoices, refunds: [] });
    } catch {
      /* fallback below */
    }
  }

  let invoices = memoryStore.invoices.map((i) => ({
    id: i.number,
    customer: "Account",
    userId: i.userId,
    amount: i.amountCents / 100,
    currency: i.currency,
    dueAt: i.dueAt ?? "—",
    status: i.status
  }));
  if (status && status !== "All") {
    invoices = invoices.filter((i) => i.status.toLowerCase().includes(status.toLowerCase()));
  }

  return jsonOk({
    invoices,
    payments: [],
    carrierInvoices: [],
    refunds: memoryStore.refunds
  });
}
