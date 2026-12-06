import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { geocodeAddress } from "@/lib/services/geocode";

const querySchema = z.object({
  q: z.string().trim().min(2).max(300)
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse({ q: searchParams.get("q") ?? "" });
  if (!parsed.success) {
    return jsonError("Missing address query (q)", 400);
  }

  try {
    const coords = await geocodeAddress(parsed.data.q);
    if (!coords) {
      return jsonOk({ lat: null, lng: null, found: false });
    }
    return jsonOk({ lat: coords[0], lng: coords[1], found: true });
  } catch {
    return jsonError("Failed to geocode address", 500);
  }
}
