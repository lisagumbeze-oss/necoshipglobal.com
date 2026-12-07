import { z } from "zod";
import { jsonError, jsonOk, requireSession } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { memoryStore } from "@/lib/repository/memory-store";
import { sendContactEmails } from "@/lib/services/shipment-notifications";
import { generateTicketNumber } from "@/lib/tracking-number";

const schema = z.object({
  subject: z.string().min(3),
  shipmentId: z.string().optional(),
  body: z.string().min(3),
  priority: z.union([z.number().int().min(1).max(3), z.enum(["Low", "Normal", "High"])]).optional()
});

function priorityToNumber(p: number | "Low" | "Normal" | "High" | undefined) {
  if (p == null) return 2;
  if (typeof p === "number") return p;
  if (p === "High") return 1;
  if (p === "Low") return 3;
  return 2;
}

export async function GET(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session?.user.id) return error!;
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const q = (searchParams.get("q") ?? "").toLowerCase();
  const isStaff = session.user.role === "admin" || Boolean(session.user.staffRole);

  if (isDatabaseConfigured()) {
    try {
      const dbTickets = await prisma.ticket.findMany({
        where: isStaff ? undefined : { userId: session.user.id },
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, email: true, companyName: true } },
          assignee: { select: { name: true, email: true } },
          shipment: { select: { trackingNumber: true } },
          messages: { orderBy: { createdAt: "asc" } }
        }
      });

      let rows = dbTickets.map((t) => ({
        id: t.number,
        customer: t.user.companyName || t.user.name || t.user.email,
        assignee: t.assignee?.name || t.assignee?.email || "Unassigned",
        subject: t.subject,
        shipmentId: t.shipment?.trackingNumber ?? t.shipmentId,
        status: t.status,
        createdAt: t.createdAt.toISOString(),
        lastReplyAt: (t.messages[t.messages.length - 1]?.createdAt ?? t.updatedAt).toISOString(),
        priority: t.priority,
        messages: t.messages.map((m) => ({
          id: m.id,
          authorId: m.authorId,
          body: m.body,
          isInternal: m.isInternal,
          createdAt: m.createdAt.toISOString()
        }))
      }));

      if (status && status !== "All") {
        rows = rows.filter((t) => t.status.toLowerCase() === status.toLowerCase());
      }
      if (q) {
        rows = rows.filter((t) =>
          `${t.id} ${t.subject} ${t.customer} ${t.shipmentId ?? ""}`.toLowerCase().includes(q)
        );
      }

      return jsonOk(rows);
    } catch {
      return jsonOk([]);
    }
  }

  let tickets = isStaff
    ? memoryStore.tickets.slice()
    : memoryStore.tickets.filter((t) => t.userId === session.user.id);
  if (status && status !== "All") tickets = tickets.filter((t) => t.status === status);
  if (q) {
    tickets = tickets.filter((t) => `${t.number} ${t.subject} ${t.shipmentId ?? ""}`.toLowerCase().includes(q));
  }
  return jsonOk(
    tickets.map((t) => ({
      id: t.number,
      customer: "Customer",
      assignee: "Unassigned",
      subject: t.subject,
      shipmentId: memoryStore.shipments.find((s) => s.id === t.shipmentId)?.trackingNumber ?? t.shipmentId,
      status: t.status,
      createdAt: t.createdAt,
      lastReplyAt: t.messages[t.messages.length - 1]?.createdAt ?? t.updatedAt,
      priority: t.priority,
      messages: t.messages
    }))
  );
}

export async function POST(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session?.user.id) return error!;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid ticket", 400, parsed.error.flatten());

  if (isDatabaseConfigured()) {
    try {
      const shipment = parsed.data.shipmentId
        ? await prisma.shipment.findFirst({
            where: { OR: [{ id: parsed.data.shipmentId }, { trackingNumber: parsed.data.shipmentId }] },
            select: { id: true }
          })
        : null;

      const created = await prisma.ticket.create({
        data: {
          number: generateTicketNumber(),
          userId: session.user.id,
          shipmentId: shipment?.id ?? null,
          subject: parsed.data.subject,
          priority: priorityToNumber(parsed.data.priority),
          messages: {
            create: {
              authorId: session.user.id,
              body: parsed.data.body,
              isInternal: false
            }
          }
        },
        include: { messages: true }
      });

      if (session.user.email) {
        await sendContactEmails({
          name: session.user.name || session.user.email,
          email: session.user.email,
          company: null,
          issueType: `Support Ticket ${created.number}: ${created.subject}`,
          trackingNumber: parsed.data.shipmentId ?? null,
          message: parsed.data.body
        });
      }

      return jsonOk(
        {
          id: created.id,
          number: created.number,
          userId: created.userId,
          subject: created.subject,
          status: created.status,
          priority: created.priority,
          createdAt: created.createdAt.toISOString(),
          messages: created.messages
        },
        { status: 201 }
      );
    } catch {
      return jsonError("Could not create ticket", 500);
    }
  }

  const now = new Date().toISOString();
  const ticket = {
    id: `tkt_${Date.now()}`,
    number: generateTicketNumber(),
    userId: session.user.id,
    assigneeId: null,
    shipmentId: parsed.data.shipmentId ?? null,
    subject: parsed.data.subject,
    status: "Open",
    priority: priorityToNumber(parsed.data.priority),
    createdAt: now,
    updatedAt: now,
    messages: [
      {
        id: `msg_${Date.now()}`,
        authorId: session.user.id,
        body: parsed.data.body,
        isInternal: false,
        createdAt: now
      }
    ]
  };
  memoryStore.tickets.unshift(ticket);
  return jsonOk(ticket, { status: 201 });
}
