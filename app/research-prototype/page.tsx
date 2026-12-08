import type { Metadata } from "next";
import { ResearchPrototypeView } from "./ResearchPrototypeView";
import { METHODOLOGY_LABEL } from "@/lib/model-constants";

export const metadata: Metadata = {
  title: `Research & Prototype — ${METHODOLOGY_LABEL} | GRYPS`,
  description:
    "GRYPS is a non-commercial research / hiring skill demo for remote connectivity decision support. Not a product for sale. Indicative assessments — not procurement, certification, or engineering advice.",
  alternates: { canonical: "https://gryps.vercel.app/research-prototype" },
};

export default function ResearchPrototypePage() {
  return <ResearchPrototypeView />;
}
