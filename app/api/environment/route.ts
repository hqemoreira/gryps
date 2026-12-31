import { NextRequest, NextResponse } from "next/server";
import { fetchAdjacentEnvironment } from "@/lib/adjacent-environment";
import {
  NORDIC_BOUNDS_ERROR,
  coordsInNordicEnvelope,
  parseEnvelopeCoord,
} from "@/lib/nordic-envelope";

export const runtime = "nodejs";

/** Named adjacent weather / space-weather series. Never a Model v0.4 score input. */
export async function GET(req: NextRequest) {
  const lat = parseEnvelopeCoord(req.nextUrl.searchParams.get("lat"));
  const lng = parseEnvelopeCoord(req.nextUrl.searchParams.get("lng"));
  if (lat == null || lng == null) {
    return NextResponse.json({ error: "lat and lng are required" }, { status: 400 });
  }
  if (!coordsInNordicEnvelope(lat, lng)) {
    return NextResponse.json({ error: NORDIC_BOUNDS_ERROR }, { status: 400 });
  }

  try {
    const environment = await fetchAdjacentEnvironment(lat, lng);
    return NextResponse.json(environment, {
      headers: { "Cache-Control": "private, max-age=300" },
    });
  } catch {
    return NextResponse.json({ error: "Environment series unavailable" }, { status: 502 });
  }
}
