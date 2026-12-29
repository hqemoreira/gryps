import { NextRequest, NextResponse } from "next/server";
import { fetchAdjacentEnvironment } from "@/lib/adjacent-environment";

export const runtime = "nodejs";

const LAT_MIN = 55;
const LAT_MAX = 85;
const LNG_MIN = -30;
const LNG_MAX = 40;

function num(raw: string | null): number | null {
  if (raw == null || raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

/** Named adjacent weather / space-weather series. Never a Model v0.4 score input. */
export async function GET(req: NextRequest) {
  const lat = num(req.nextUrl.searchParams.get("lat"));
  const lng = num(req.nextUrl.searchParams.get("lng"));
  if (lat == null || lng == null) {
    return NextResponse.json({ error: "lat and lng are required" }, { status: 400 });
  }
  if (lat < LAT_MIN || lat > LAT_MAX || lng < LNG_MIN || lng > LNG_MAX) {
    return NextResponse.json(
      { error: "Coordinates must be within Nordic/Arctic bounds (lat 55–85°, lng −30–40°)." },
      { status: 400 }
    );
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
