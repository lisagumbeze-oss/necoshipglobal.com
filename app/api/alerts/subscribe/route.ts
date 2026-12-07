import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { sendSms } from "@/lib/services/sms";
import { memoryStore } from "@/lib/repository/memory-store";
import {
  sendPickupEmails,
  sendTrackingAlertSubscribedEmail
} from "@/lib/services/shipment-notifications";

const schema = z.object({
  trackingNumber: z.string().min(3),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  pickupRequest: z
    .object({
      contactName: z.string().min(1),
      address: z.string().min(3),
      windowStart: z.string().min(1),
      windowEnd: z.string().min(1),
      notes: z.string().optional()
    })
    .optional()
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid alert subscription", 400);
  if (!parsed.data.email && !parsed.data.phone && !parsed.data.pickupRequest) {
    return jsonError("Provide email and/or phone", 400);
  }

  const { trackingNumber, email, phone, pickupRequest } = parsed.data;

  memoryStore.notificationPrefs.push({
    userId: email ?? phone ?? "anonymous",
    eventType: `tracking:${trackingNumber}`,
    email: Boolean(email),
    sms: Boolean(phone),
    push: false
  });

  if (pickupRequest) {
    const reference = `PKP-${Date.now().toString().slice(-8)}`;
    if (isDatabaseConfigured()) {
      try {
        const matchedShipment = await prisma.shipment.findFirst({
          where: { trackingNumber: { equals: trackingNumber, mode: "insensitive" } }
        });
        if (matchedShipment) {
          await prisma.pickup.upsert({
            where: { shipmentId: matchedShipment.id },
            update: {
              scheduledStart: new Date(pickupRequest.windowStart),
              scheduledEnd: new Date(pickupRequest.windowEnd),
              status: "SCHEDULED",
              addressSnapshot: {
                contactName: pickupRequest.contactName,
                address: pickupRequest.address,
                phone: phone || null,
                email: email || null,
                notes: pickupRequest.notes || null
              }
            },
            create: {
              shipmentId: matchedShipment.id,
              scheduledStart: new Date(pickupRequest.windowStart),
              scheduledEnd: new Date(pickupRequest.windowEnd),
              status: "SCHEDULED",
              addressSnapshot: {
                contactName: pickupRequest.contactName,
                address: pickupRequest.address,
                phone: phone || null,
                email: email || null,
                notes: pickupRequest.notes || null
              }
            }
          });
        } else if (email) {
          await prisma.contactMessage.create({
            data: {
              name: pickupRequest.contactName,
              email,
              issueType: `Pickup Request (${reference})`,
              trackingNumber,
              message: [
                `Address: ${pickupRequest.address}`,
                phone ? `Phone: ${phone}` : null,
                `Window: ${pickupRequest.windowStart} → ${pickupRequest.windowEnd}`,
                pickupRequest.notes ? `Notes: ${pickupRequest.notes}` : null
              ]
                .filter(Boolean)
                .join("\n")
            }
          });
        }
      } catch {
        /* continue with notification */
      }
    }

    const emailResult = await sendPickupEmails({
      reference,
      trackingNumber: trackingNumber.startsWith("pickup_") ? null : trackingNumber,
      address: pickupRequest.address,
      contactName: pickupRequest.contactName,
      phone: phone || null,
      email: email || "",
      windowStart: pickupRequest.windowStart,
      windowEnd: pickupRequest.windowEnd,
      notes: pickupRequest.notes || null
    });

    if (phone) {
      await sendSms({
        to: phone,
        body: `NecoShip pickup ${reference} scheduled (${pickupRequest.windowStart}).`
      });
    }

    return jsonOk({
      subscribed: true,
      reference,
      customerConfirmationSent: emailResult.customerSent,
      adminNotified: emailResult.adminSent
    });
  }

  if (email) {
    await sendTrackingAlertSubscribedEmail({ email, trackingNumber });
  }
  if (phone) {
    await sendSms({
      to: phone,
      body: `NecoShip alerts enabled for ${trackingNumber}`
    });
  }

  return jsonOk({ subscribed: true });
}
