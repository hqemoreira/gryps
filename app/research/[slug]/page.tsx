import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LangPageChrome } from "@/components/LangPageChrome";
import { ResearchAssessmentView } from "@/components/ResearchAssessmentView";
import { getAllResearchEntries, getResearchEntry } from "@/lib/research-library";
import { attachAdjacentEnvironment } from "@/lib/adjacent-environment";
import { resolveResearchAssessment } from "@/lib/research-resolve";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return getAllResearchEntries().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = getResearchEntry(slug);
  if (!entry) return { title: "Assessment not found | GRYPS" };

  const resolved = await resolveResearchAssessment(slug);
  const score = resolved?.result.resilience_signature.score;
  const grade = resolved?.result.resilience_signature.grade;
  const title =
    score != null && grade
      ? `${entry.title} — Resilience Signature ${score}/${grade} | GRYPS`
      : `${entry.title} | GRYPS Research Library`;
  const description = `${entry.subtitle}. ${entry.context.slice(0, 140)}…`;

  return {
    title,
    description,
    alternates: { canonical: `https://gryps.vercel.app/research/${slug}` },
    openGraph: { title, description, type: "article" },
    twitter: { card: "summary", title, description },
  };
}

export default async function ResearchAssessmentPage({ params }: Props) {
  const { slug } = await params;
  const data = await resolveResearchAssessment(slug);
  if (!data) notFound();
  data.result = await attachAdjacentEnvironment(data.result, data.input.lat, data.input.lng);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `${data.entry.title} — Resilience Signature`,
    description: data.entry.context,
    creator: {
      "@type": "Organization",
      name: "GRYPS",
      url: "https://gryps.vercel.app",
    },
    spatialCoverage: {
      "@type": "Place",
      geo: {
        "@type": "GeoCoordinates",
        latitude: data.input.lat,
        longitude: data.input.lng,
      },
    },
    variableMeasured: "Connectivity Resilience Score",
    isAccessibleForFree: true,
    creativeWorkStatus: "Research prototype",
  };

  return (
    <LangPageChrome
      secondaryLink={{ href: "/research", en: "Research Library", fi: "Tutkimuskirjasto" }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="gryps-page-under-nav">
        <ResearchAssessmentView data={data} />
      </div>
    </LangPageChrome>
  );
}
