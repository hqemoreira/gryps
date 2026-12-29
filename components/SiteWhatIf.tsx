"use client";

import { useMemo, useState } from "react";
import {
  ADVISOR_PROVIDERS,
  parseProviders,
  scoreDeterministic,
  type ScoreInput,
} from "@/lib/deterministic-score";
import type { AssessmentInputs } from "@/lib/resilience-colors";
import { TypeLabel } from "@/components/TypeLabel";

type Lang = "en" | "fi";

const COPY = {
  en: {
    title: "WHAT-IF ARCHITECTURE",
    lead: "Change catalog paths for this same site. Score, risks, and posture unknowns recompute. This is not a purchase recommendation.",
    run: "Compare this architecture",
    current: "Current",
    proposed: "Proposed",
    delta: "Score change",
    risks: "Risks",
    unknowns: "Unknown independence cells",
    none: "None",
  },
  fi: {
    title: "ENTÄ-JOS-ARKKITEHTUURI",
    lead: "Vaihda hakemistopolkuja samalle kohteelle. Piste, riskit ja tuntemattomat riippumattomuussolut lasketaan uudelleen. Tämä ei ole hankintasuositus.",
    run: "Vertaa tätä arkkitehtuuria",
    current: "Nykyinen",
    proposed: "Ehdotettu",
    delta: "Pistemuutos",
    risks: "Riskit",
    unknowns: "Tuntemattomat riippumattomuussolut",
    none: "Ei mitään",
  },
} as const;

function toggleId(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function SiteWhatIf({
  input,
  lang = "en",
}: {
  input: AssessmentInputs;
  lang?: Lang;
}) {
  const t = COPY[lang];
  const initial = useMemo(() => {
    const structured = input.providers?.filter((id) => id && id !== "none") ?? [];
    if (structured.length) return structured;
    return parseProviders({
      lat: input.lat,
      sector: input.sector,
      autonomy: input.autonomy_level,
      criticality: input.operation_criticality,
      current_setup: input.current_setup,
    }).map((p) => p.id);
  }, [input]);
  const [proposed, setProposed] = useState<string[]>(initial);
  const [ran, setRan] = useState(false);

  const baseInput: ScoreInput = useMemo(
    () => ({
      lat: input.lat,
      lng: input.lng,
      sector: input.sector,
      autonomy: input.autonomy_level,
      criticality: input.operation_criticality,
      providers: initial.length ? initial : undefined,
      current_setup: input.current_setup,
      priorities: input.priorities,
      duty_must_continue: input.duty_must_continue,
      degraded_state: input.degraded_state,
      shared_power: input.shared_power,
      shared_backhaul: input.shared_backhaul,
      shared_terminal: input.shared_terminal,
      backup_tested: input.backup_tested,
    }),
    [input, initial]
  );

  const current = useMemo(() => scoreDeterministic(baseInput), [baseInput]);
  const next = useMemo(
    () =>
      scoreDeterministic({
        ...baseInput,
        providers: proposed,
        current_setup: undefined,
      }),
    [baseInput, proposed]
  );

  const delta = next.resilience_signature.score - current.resilience_signature.score;

  return (
    <div
      style={{
        backgroundColor: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: "16px 20px",
      }}
    >
      <TypeLabel kind="MODELLED" />
      <p
        style={{
          fontFamily: "var(--font-data)",
          fontSize: 9,
          color: "var(--text-dim)",
          letterSpacing: "0.12em",
          margin: "8px 0",
        }}
      >
        {t.title}
      </p>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: 12,
          color: "var(--text-muted)",
          lineHeight: 1.55,
          marginBottom: 12,
        }}
      >
        {t.lead}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        {ADVISOR_PROVIDERS.map((p) => {
          const selected = proposed.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                setProposed((prev) => toggleId(prev, p.id));
                setRan(false);
              }}
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: 12,
                padding: "6px 10px",
                borderRadius: 6,
                cursor: "pointer",
                border: selected ? "1px solid var(--accent-cyan)" : "1px solid var(--border2)",
                backgroundColor: selected ? "rgba(34,211,238,0.12)" : "var(--surface2)",
                color: selected ? "var(--accent-cyan)" : "var(--text-muted)",
              }}
            >
              {p.name}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => setRan(true)}
        className="gryps-cta-btn"
        style={{ marginBottom: ran ? 14 : 0 }}
      >
        {t.run}
      </button>
      {ran && (
        <div style={{ display: "grid", gap: 8 }}>
          <Row
            label={t.current}
            value={`${current.resilience_signature.score}/100 · ${current.resilience_signature.grade}`}
          />
          <Row
            label={t.proposed}
            value={`${next.resilience_signature.score}/100 · ${next.resilience_signature.grade}`}
          />
          <Row
            label={t.delta}
            value={delta < 0 ? `−${Math.abs(delta)}` : `${delta > 0 ? "+" : ""}${delta}`}
          />
          <Row
            label={t.risks}
            value={
              next.risk_factors.map((r) => r.label).join("; ") || t.none
            }
          />
          <Row
            label={t.unknowns}
            value={String(next.posture?.unknown_count ?? 0)}
          />
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <p style={{ fontFamily: "var(--font-ui)", fontSize: 12, color: "var(--text)", margin: 0 }}>
      <span style={{ color: "var(--text-dim)" }}>{label}: </span>
      {value}
    </p>
  );
}
