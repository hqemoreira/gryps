"use client";

import { useEffect, useMemo, useState } from "react";
import { SitePosturePanel } from "@/components/SitePosturePanel";
import { SiteWhatIf } from "@/components/SiteWhatIf";
import { postureFromInputs } from "@/lib/attach-derived";
import type { AssessmentInputs } from "@/lib/resilience-colors";
import {
  applyAdjacentEnvironment,
  type AdjacentEnvironment,
  type SitePosture,
} from "@/lib/site-posture";

type Lang = "en" | "fi";

/** Deterministic posture + what-if on the initial Signature. Does not change Model v0.4 scores. */
export function TeaserContinuity({
  inputs,
  lang = "en",
  onPosture,
}: {
  inputs: AssessmentInputs;
  lang?: Lang;
  onPosture?: (posture: SitePosture) => void;
}) {
  const inputKey = useMemo(() => JSON.stringify(inputs), [inputs]);
  const stableInputs = useMemo(() => JSON.parse(inputKey) as AssessmentInputs, [inputKey]);
  const base = useMemo(() => postureFromInputs(stableInputs), [stableInputs]);
  const [environment, setEnvironment] = useState<AdjacentEnvironment | null>(null);
  const [seenKey, setSeenKey] = useState(inputKey);

  if (seenKey !== inputKey) {
    setSeenKey(inputKey);
    setEnvironment(null);
  }

  useEffect(() => {
    if (stableInputs.lat == null || stableInputs.lng == null) return;
    let cancelled = false;
    void fetch(
      `/api/environment?lat=${encodeURIComponent(String(stableInputs.lat))}&lng=${encodeURIComponent(String(stableInputs.lng))}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((next: AdjacentEnvironment | null) => {
        if (cancelled || !next?.weather || !next?.space_weather) return;
        setEnvironment(next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [inputKey, stableInputs.lat, stableInputs.lng]);

  const posture = useMemo(
    () => (environment ? applyAdjacentEnvironment(base, environment) : base),
    [base, environment]
  );

  useEffect(() => {
    onPosture?.(posture);
  }, [onPosture, posture]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SitePosturePanel posture={posture} lang={lang} />
      <SiteWhatIf input={stableInputs} lang={lang} />
    </div>
  );
}
