"use client";

import type { ReactNode } from "react";
import { localizeBand } from "@/lib/rank-copy";

export type CompositionBarLayer = {
  id: string;
  band: string;
  points: number;
  max: number;
};

/** Shared Model v0.4 Conditions / Mitigation bars for the hero sample and Initial Assessment. */
export function CompositionBars({
  lang,
  layers,
  heading,
  headingSize,
  headingTracking,
  headingMarginBottom,
  marginTop,
  children,
}: {
  lang: "en" | "fi";
  layers: CompositionBarLayer[];
  heading: string;
  headingSize: string | number;
  headingTracking: string;
  headingMarginBottom: number;
  marginTop: number;
  children?: ReactNode;
}) {
  const layerLabel = (id: string) =>
    id === "conditions"
      ? lang === "fi"
        ? "Olosuhteet"
        : "Conditions"
      : lang === "fi"
        ? "Lievennys"
        : "Mitigation";

  return (
    <div className="gryps-comp-bars" style={{ marginTop }}>
      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: headingSize,
          color: "var(--text-dim)",
          letterSpacing: headingTracking,
          marginBottom: headingMarginBottom,
        }}
      >
        {heading}
      </p>
      {layers.map((layer) => {
        const pct =
          layer.max > 0 ? Math.max(0, Math.min(100, (layer.points / layer.max) * 100)) : 0;
        return (
          <div key={layer.id} className="gryps-comp-row">
            <span
              style={{ fontFamily: "var(--font-ui)", fontSize: 11, color: "var(--text-muted)" }}
            >
              {layerLabel(layer.id)} · {localizeBand(layer.band, lang)}
            </span>
            <span
              style={{
                fontFamily: "var(--font-data)",
                fontSize: 11,
                color: "var(--text)",
                fontWeight: 700,
              }}
            >
              {layer.points}/{layer.max}
            </span>
            <div className="gryps-comp-track">
              <div className="gryps-comp-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
      {children}
    </div>
  );
}
