import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getSiteBySlug, getAllSites } from "@/lib/signatures-db";
import { attachAdjacentEnvironment } from "@/lib/adjacent-environment";
import { attachDerivedAssessment } from "@/lib/attach-derived";
import { parseProviders } from "@/lib/deterministic-score";
import { scoreSiteSync } from "@/lib/scoring";
import { LeftoverSignatureView } from "@/components/LeftoverSignatureView";
import {
  getResearchByLegacySignatureSlug,
  isThinSignatureSlug,
  RESEARCH_LIBRARY,
} from "@/lib/research-library";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const research =
    getResearchByLegacySignatureSlug(slug) ??
    RESEARCH_LIBRARY.find((e) => e.source === "seed" && e.sourceId === slug);
  if (research) {
    return {
      title: `${research.title} | GRYPS`,
      robots: { index: false, follow: true },
      alternates: { canonical: `https://gryps.vercel.app/research/${research.slug}` },
    };
  }

  const site = await getSiteBySlug(slug);
  if (!site) return { title: "Site not found | GRYPS", robots: { index: false, follow: false } };

  const live = scoreSiteSync({
    site_coordinates: { lat: site.lat, lng: site.lng },
    sector: site.sector,
    autonomy_level: site.autonomy_level,
    operation_criticality: site.operation_criticality,
    current_setup: site.current_setup ?? undefined,
  });
  const { score, grade, summary } = live.resilience_signature;
  return {
    title: `${site.name} — Resilience Signature ${score}/${grade} | GRYPS`,
    description: summary,
    robots: { index: false, follow: false },
    // Thin Site XX pages stay available for map/dev but are not search assets.
  };
}

export default async function SignatureSitePage({ params }: Props) {
  const { slug } = await params;

  const research =
    getResearchByLegacySignatureSlug(slug) ??
    RESEARCH_LIBRARY.find((e) => e.source === "seed" && e.sourceId === slug);
  if (research) {
    permanentRedirect(`/research/${research.slug}`);
  }

  const site = await getSiteBySlug(slug);
  if (!site) notFound();

  const live = scoreSiteSync({
    site_coordinates: { lat: site.lat, lng: site.lng },
    sector: site.sector,
    autonomy_level: site.autonomy_level,
    operation_criticality: site.operation_criticality,
    current_setup: site.current_setup ?? undefined,
  });
  const { score, grade } = live.resilience_signature;
  const providers = parseProviders({
    sector: site.sector,
    autonomy: site.autonomy_level,
    criticality: site.operation_criticality,
    current_setup: site.current_setup ?? undefined,
    lat: site.lat,
  }).map((p) => p.id);
  const input = {
    lat: site.lat,
    lng: site.lng,
    sector: site.sector,
    autonomy_level: site.autonomy_level,
    operation_criticality: site.operation_criticality,
    current_setup: site.current_setup ?? undefined,
    providers,
  };
  const result = await attachAdjacentEnvironment(
    attachDerivedAssessment(live, input),
    site.lat,
    site.lng
  );
  const thin = isThinSignatureSlug(slug);

  return (
    <LeftoverSignatureView
      name={site.name}
      lat={site.lat}
      thin={thin}
      score={score}
      grade={grade}
      result={result}
      input={input}
    />
  );
}

export async function generateStaticParams() {
  try {
    const sites = await getAllSites();
    return sites.map((s) => ({ slug: s.slug }));
  } catch {
    return [];
  }
}
