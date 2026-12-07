import { z } from "zod";
import { jsonError, jsonOk, requireSession } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { createQuote, listQuotes } from "@/lib/repository/shipments";
import { sendQuoteEmails } from "@/lib/services/shipment-notifications";

const schema = z.object({
  originCountry: z.string().min(2),
  originCity: z.string().min(1),
  destCountry: z.string().min(2).optional(),
  destinationCountry: z.string().min(2).optional(),
  destCity: z.string().min(1).optional(),
  destinationCity: z.string().min(1).optional(),
  packageType: z.string().optional(),
  shippingMethod: z.string().optional(),
  weightKg: z.number().positive(),
  lengthCm: z.number().positive().optional(),
  widthCm: z.number().positive().optional(),
  heightCm: z.number().positive().optional(),
  declaredValueCents: z.number().int().nonnegative().optional(),
  declaredValue: z.number().nonnegative().optional(),
  commodity: z.string().optional(),
  quantity: z.number().int().positive().optional(),
  contactName: z.string().min(1).optional(),
  contactEmail: z.string().email().optional(),
  notes: z.string().optional()
});

export async function GET(request: Request) {
  const { session, error } = await requireSession();
  if (error || !session?.user.id) return error!;
  const savedOnly = new URL(request.url).searchParams.get("saved") === "1";

  if (isDatabaseConfigured()) {
    try {
      const dbQuotes = await prisma.quote.findMany({
        where: {
          userId: session.user.id,
          ...(savedOnly ? { saved: true } : {})
        },
        orderBy: { createdAt: "desc" }
      });
      return jsonOk(dbQuotes);
    } catch {
      return jsonOk([]);
    }
  }

  const quotes = listQuotes({ userId: session.user.id, savedOnly });
  return jsonOk(quotes);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid quote request", 400, parsed.error.flatten());

  const destCountry = parsed.data.destCountry || parsed.data.destinationCountry || "";
  const destCity = parsed.data.destCity || parsed.data.destinationCity || "";
  if (destCountry.length < 2 || destCity.length < 1) {
    return jsonError("Destination country and city are required", 400);
  }

  const declaredValueCents =
    parsed.data.declaredValueCents ??
    (parsed.data.declaredValue != null ? Math.round(parsed.data.declaredValue * 100) : undefined);

  const { session } = await requireSession();
  const quote = await createQuote({
    originCountry: parsed.data.originCountry,
    originCity: parsed.data.originCity,
    destCountry,
    destCity,
    packageType: parsed.data.packageType,
    weightKg: parsed.data.weightKg,
    lengthCm: parsed.data.lengthCm,
    widthCm: parsed.data.widthCm,
    heightCm: parsed.data.heightCm,
    declaredValueCents,
    commodity: parsed.data.commodity,
    quantity: parsed.data.quantity,
    userId: session?.user.id
  });

  const reference = `QR-${Date.now().toString().slice(-8)}`;
  const contactName = parsed.data.contactName || session?.user.name || "Customer";
  const contactEmail = parsed.data.contactEmail || session?.user.email || "";

  if (isDatabaseConfigured()) {
    try {
      await prisma.quote.create({
        data: {
          userId: session?.user.id ?? null,
          originCountry: parsed.data.originCountry,
          originCity: parsed.data.originCity,
          destCountry,
          destCity,
          packageType: "BOX",
          weightKg: parsed.data.weightKg,
          lengthCm: parsed.data.lengthCm,
          widthCm: parsed.data.widthCm,
          heightCm: parsed.data.heightCm,
          declaredValueCents,
          commodity: parsed.data.commodity,
          quantity: parsed.data.quantity ?? 1,
          dutyTaxEstimateCents: quote.dutyTaxEstimateCents,
          carbonKg: quote.carbonKg
        }
      });

      if (contactEmail) {
        await prisma.contactMessage.create({
          data: {
            name: contactName,
            email: contactEmail,
            issueType: `Quote Request (${reference})`,
            message: [
              `Lane: ${parsed.data.originCity}, ${parsed.data.originCountry} → ${destCity}, ${destCountry}`,
              `Method: ${parsed.data.shippingMethod || "AIR"}`,
              `Weight: ${parsed.data.weightKg} kg (qty ${parsed.data.quantity ?? 1})`,
              parsed.data.commodity ? `Commodity: ${parsed.data.commodity}` : null,
              parsed.data.notes ? `Notes: ${parsed.data.notes}` : null
            ]
              .filter(Boolean)
              .join("\n")
          }
        });
      }
    } catch {
      /* continue with response */
    }
  }

  let emailStatus = { customerSent: false, adminSent: false };
  if (contactEmail) {
    emailStatus = await sendQuoteEmails({
      reference,
      originCountry: parsed.data.originCountry,
      originCity: parsed.data.originCity,
      destinationCountry: destCountry,
      destinationCity: destCity,
      shippingMethod: parsed.data.shippingMethod || "EXPRESS",
      weightKg: parsed.data.weightKg,
      lengthCm: parsed.data.lengthCm,
      widthCm: parsed.data.widthCm,
      heightCm: parsed.data.heightCm,
      quantity: parsed.data.quantity,
      commodity: parsed.data.commodity,
      declaredValueUsd: declaredValueCents != null ? declaredValueCents / 100 : undefined,
      contactName,
      contactEmail,
      notes: parsed.data.notes
    });
  }

  return jsonOk({
    ...quote,
    reference,
    customerConfirmationSent: emailStatus.customerSent,
    adminNotified: emailStatus.adminSent
  });
}
