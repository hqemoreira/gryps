import type { Metadata } from "next";
import { ReferenceScenarioIndex } from "@/components/ReferenceScenarioIndex";

export const metadata: Metadata = {
  title: "Nordic reference scenarios — GRYPS",
  description:
    "Phase 1 reference evidence for a Lapland mine, a North Sea platform, and a northern electricity substation. Public sources and explicit limits. Not operator surveys.",
  alternates: { canonical: "https://gryps.vercel.app/research/reference" },
};

export default function ReferenceIndexPage() {
  return <ReferenceScenarioIndex />;
}
