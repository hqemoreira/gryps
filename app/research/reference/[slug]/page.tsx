import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReferenceScenarioView } from "@/components/ReferenceScenarioView";
import { getReferenceScenario, getReferenceScenarios } from "@/lib/nordic-reference/scenarios";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getReferenceScenarios().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const scenario = getReferenceScenario(slug);
  if (!scenario) return { title: "Reference not found — GRYPS" };
  return {
    title: `${scenario.title.en} — Nordic reference — GRYPS`,
    description: scenario.purpose.en,
    alternates: { canonical: `https://gryps.vercel.app/research/reference/${scenario.slug}` },
  };
}

export default async function ReferenceScenarioPage({ params }: Props) {
  const { slug } = await params;
  const scenario = getReferenceScenario(slug);
  if (!scenario) notFound();
  return <ReferenceScenarioView scenario={scenario} />;
}
