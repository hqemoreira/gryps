import { NextResponse } from "next/server";
import { getAllSites } from "@/lib/signatures-db";
import { scoreSiteSync } from "@/lib/scoring";

export async function GET() {
  try {
    const sites = await getAllSites();
    const summary = sites.map((s) => {
      const live = scoreSiteSync({
        site_coordinates: { lat: s.lat, lng: s.lng },
        sector: s.sector,
        autonomy_level: s.autonomy_level,
        operation_criticality: s.operation_criticality,
        current_setup: s.current_setup ?? undefined,
      });
      return {
        slug: s.slug,
        name: s.name,
        lat: s.lat,
        lng: s.lng,
        sector: s.sector,
        autonomy_level: s.autonomy_level,
        operation_criticality: s.operation_criticality,
        score: live.resilience_signature.score,
        grade: live.resilience_signature.grade,
        summary: live.resilience_signature.summary,
      };
    });
    return NextResponse.json({ sites: summary });
  } catch (err) {
    console.error("Failed to fetch signature sites:", err);
    return NextResponse.json({ sites: [] }, { status: 500 });
  }
}
