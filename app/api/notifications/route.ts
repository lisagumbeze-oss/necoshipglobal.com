import { jsonError, jsonOk, requireSession } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { memoryStore } from "@/lib/repository/memory-store";
import type { NotificationCategory } from "@prisma/client";

const VALID_CATEGORIES = new Set<string>(["SHIPMENT_UPDATES", "BILLING", "SYSTEM", "PROMOTIONS"]);

export async function GET(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session?.user.id) return error!;
  const category = new URL(request.url).searchParams.get("category");

  if (isDatabaseConfigured()) {
    try {
      const items = await prisma.notification.findMany({
        where: {
          userId: session.user.id,
          ...(category && category !== "All" && VALID_CATEGORIES.has(category)
            ? { category: category as NotificationCategory }
            : {}),
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      });
      return jsonOk(
        items.map((n) => ({
          id: n.id,
          userId: n.userId,
          category: n.category,
          title: n.title,
          message: n.message,
          href: n.href ?? undefined,
          read: n.read,
          createdAt: n.createdAt.toISOString(),
        }))
      );
    } catch {
      return jsonOk([]);
    }
  }

  const items = memoryStore.notifications.filter((n) => {
    if (n.userId !== session.user.id) return false;
    if (category && category !== "All" && n.category !== category) return false;
    return true;
  });
  return jsonOk(items);
}

export async function PATCH(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session?.user.id) return error!;
  const body = (await request.json().catch(() => null)) as { id?: string; markAllRead?: boolean } | null;

  if (isDatabaseConfigured()) {
    if (body?.markAllRead) {
      await prisma.notification.updateMany({
        where: { userId: session.user.id, read: false },
        data: { read: true },
      });
      return jsonOk({ updated: true });
    }
    if (!body?.id) return jsonError("Missing id", 400);
    const existing = await prisma.notification.findFirst({
      where: { id: body.id, userId: session.user.id },
    });
    if (!existing) return jsonError("Not found", 404);
    const updated = await prisma.notification.update({
      where: { id: existing.id },
      data: { read: true },
    });
    return jsonOk({
      id: updated.id,
      userId: updated.userId,
      category: updated.category,
      title: updated.title,
      message: updated.message,
      href: updated.href ?? undefined,
      read: updated.read,
      createdAt: updated.createdAt.toISOString(),
    });
  }

  if (body?.markAllRead) {
    memoryStore.notifications.forEach((n) => {
      if (n.userId === session.user.id) n.read = true;
    });
    return jsonOk({ updated: true });
  }
  if (!body?.id) return jsonError("Missing id", 400);
  const item = memoryStore.notifications.find((n) => n.id === body.id && n.userId === session.user.id);
  if (!item) return jsonError("Not found", 404);
  item.read = true;
  return jsonOk(item);
}
