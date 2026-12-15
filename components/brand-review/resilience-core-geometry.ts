/**
 * Phase 1 + 1.5 exploration geometry for GRYPS mark concepts.
 * Canonical SVG files: docs/brand/resilience-core-*.svg
 * viewBox 0 0 128 128 — flat, monochrome-first, no gradients/filters.
 */

export type ResilienceCoreId =
  | "convergence"
  | "interlock"
  | "continuity"
  | "dynamic-core"
  | "reveal"
  | "sightline"
  | "breach-path"
  | "reading"
  | "open-account"
  | "alignment"
  | "threshold"
  | "clarity-cut";

export type ConceptFamily =
  | "original"
  | "perception"
  | "continuity-resilience"
  | "intelligence"
  | "possibility";

export type ResilienceCoreConcept = {
  id: ResilienceCoreId;
  file: string;
  name: string;
  family: ConceptFamily;
  familyLabel: string;
  tagline: string;
  narrative: string;
  grypsLink: string;
  emotion: string;
  geometry: string;
  silhouette: string;
  communicates: string;
  distinctive: string;
  smallSizeRisk: string;
  vsGrok: string;
  genericRisk: string;
  originality: string;
  phase: "1" | "1.5";
  shortlist?: boolean;
};

export const RC_VIEWBOX = "0 0 128 128";

/* ─── 01 Convergence ─── */
export const CONVERGENCE_PATHS = [
  "M8 118 L52 80 L60 90 L20 124 Z",
  "M10 14 L52 58 L62 50 L26 4 Z",
  "M120 118 L76 80 L68 90 L108 124 Z",
  "M70 54 L104 18 L120 30 L82 64 Z",
] as const;
export const CONVERGENCE_NODE = { cx: 64, cy: 68, r: 14 } as const;

/* ─── 02 Interlock ─── */
export const INTERLOCK_CLASP = "M22 26 H90 V50 H54 V78 H106 V102 H38 V78 H70 V50 H22 Z";
export const INTERLOCK_APERTURE = "M48 58 L78 58 L64 82 Z";
export const INTERLOCK_LATCHES = [
  "M18 96 L42 72 L54 82 L30 106 Z",
  "M86 22 L110 46 L98 56 L74 32 Z",
] as const;

/* ─── 03 Continuity ─── */
export const CONTINUITY_CENTERLINE = "M28 30 H100 V64 H28 V98 H100";
export const CONTINUITY_STROKE = 22;
export const CONTINUITY_NODE = { cx: 100, cy: 98, r: 12 } as const;

/* ─── 04 Dynamic Core ─── */
export const DYNAMIC_CORE_PATHS = [
  "M48 56 L70 70 L56 98 L32 78 Z",
  "M66 66 L110 20 L122 34 L76 78 Z",
  "M42 68 L10 54 L16 38 L48 60 Z",
  "M56 90 L82 118 L66 122 L48 98 Z",
] as const;
export const DYNAMIC_NODE = { cx: 112, cy: 24, r: 9 } as const;

/* ─── 05 Reveal ─── */
export const REVEAL_FIELD =
  "M16 24 L112 16 L118 104 L22 112 Z M44 40 L86 34 L90 78 L48 84 Z";
export const REVEAL_INNER = "M56 48 L72 46 L74 70 L58 72 Z";

/* ─── 06 Sightline ─── */
export const SIGHTLINE_BEAM = "M8 54 H120 V74 H8 Z";
export const SIGHTLINE_TICK = "M68 14 H88 V114 H68 Z";
export const SIGHTLINE_APERTURE = { cx: 78, cy: 64, r: 14, sw: 7 } as const;

/* ─── 07 Breach Path ─── */
export const BREACH_OUTER_A = "M20 100 V28 H100";
export const BREACH_OUTER_B = "M100 52 V100 H48";
export const BREACH_INNER = "M40 100 V48 H84 V84 H108";
export const BREACH_NODE = { cx: 108, cy: 84, r: 10 } as const;

/* ─── 08 Reading ─── */
export const READING_BANDS = [
  "M18 28 H78 V44 H18 Z",
  "M18 54 H98 V70 H18 Z",
  "M18 80 H58 V96 H18 Z",
] as const;
export const READING_CURSOR = "M88 18 H104 V110 H88 Z";
export const READING_NODE = { cx: 96, cy: 62, r: 9 } as const;

/* ─── 09 Open Account ─── */
export const OPEN_FRAME = "M28 100 V28 H100 V72";
export const OPEN_NODE = { cx: 100, cy: 28, r: 11 } as const;
export const OPEN_LEDGER = "M72 88 H108 V108 H72 Z";

/* ─── 10 Alignment ─── */
export const ALIGNMENT_SHARDS = [
  "M22 86 L46 40 L58 46 L34 92 Z",
  "M48 78 L72 28 L86 34 L62 84 Z",
  "M74 70 L98 22 L112 28 L88 76 Z",
] as const;
export const ALIGNMENT_AXIS = "M18 98 H114 V110 H18 Z";

/* ─── 11 Threshold ─── */
export const THRESHOLD_LINE = "M12 70 H116 V84 H12 Z";
export const THRESHOLD_PEAK = "M42 84 L64 16 L86 84 Z";
export const THRESHOLD_NODE = { cx: 64, cy: 20, r: 10 } as const;

/* ─── 12 Clarity Cut ─── */
export const CLARITY_FIELD = "M20 20 H108 V108 H20 Z M54 20 H74 V108 H54 Z";
export const CLARITY_NODE = { cx: 64, cy: 64, r: 11 } as const;

export const FAMILY_ORDER: ConceptFamily[] = [
  "original",
  "perception",
  "continuity-resilience",
  "intelligence",
  "possibility",
];

export const FAMILY_LABELS: Record<ConceptFamily, string> = {
  original: "Family A — Original Phase 1",
  perception: "Family B — Perception & orientation",
  "continuity-resilience": "Family C — Continuity under disruption",
  intelligence: "Family D — Intelligence instruments",
  possibility: "Family E — Threshold & possibility",
};

export const CONCEPTS: ResilienceCoreConcept[] = [
  {
    id: "convergence",
    file: "resilience-core-01-convergence.svg",
    name: "Convergence",
    family: "original",
    familyLabel: FAMILY_LABELS.original,
    phase: "1",
    tagline: "Three routes resolve into one decision.",
    narrative:
      "Multiple independent inputs meet a shared resolution point; one route continues. Literal diagram of multi-path → decision.",
    grypsLink:
      "Maps to redundancy and ranked options — but GRYPS is more than a junction: it is understanding under uncertainty.",
    emotion: "Decisive, clear, slightly mechanical.",
    geometry: "Three inbound wedges, central disc, one outbound stem.",
    silhouette: "Asymmetric X with a heavy centre.",
    communicates:
      "Multiple connectivity sources and evidence streams meet; an intelligent route continues from the shared node.",
    distinctive: "Inbound triad + single outbound stem around a solid core node.",
    smallSizeRisk: "Inbound gaps can blob below 16px.",
    vsGrok: "Junction, not circular G + piercing blade.",
    genericRisk: "Can read as a generic network hub / telecom node.",
    originality: "Moderate — conceptually clear, visually familiar in tech.",
    shortlist: true,
  },
  {
    id: "interlock",
    file: "resilience-core-02-interlock.svg",
    name: "Interlock",
    family: "original",
    familyLabel: FAMILY_LABELS.original,
    phase: "1",
    tagline: "Routes weave into one resilient figure.",
    narrative: "Interdependence expressed as a clasp with negative-space aperture.",
    grypsLink: "Shared vs independent dependencies — but silhouette leans puzzle/link generic.",
    emotion: "Structural, dependable, a little closed.",
    geometry: "L-clasp + triangular hole + latch ribbons.",
    silhouette: "Horizontal interlocking block.",
    communicates: "Interdependence and redundancy through shared structure.",
    distinctive: "Triangular aperture inside a clasp.",
    smallSizeRisk: "Aperture and latches weaken at 16px.",
    vsGrok: "Rectilinear clasp, not orbital G.",
    genericRisk: "Puzzle / chain-link / cybersecurity adjacency.",
    originality: "Low–moderate.",
  },
  {
    id: "continuity",
    file: "resilience-core-03-continuity.svg",
    name: "Continuity",
    family: "original",
    familyLabel: FAMILY_LABELS.original,
    phase: "1",
    tagline: "One uninterrupted engineered system.",
    narrative: "A continuous switchback that keeps going — operational persistence.",
    grypsLink: "Operational continuity under disruption; still reads as infrastructure routing.",
    emotion: "Steady, engineered, somewhat industrial.",
    geometry: "Thick S-switchback stroke + terminus node.",
    silhouette: "Blocky S / numeral-2 profile.",
    communicates: "Reliability and continuity of operations.",
    distinctive: "Three-run switchback with terminus.",
    smallSizeRisk: "Corners clog; can read as “2”.",
    vsGrok: "Orthogonal path, not circular bowl + blade.",
    genericRisk: "Circuit-trace / industrial routing / numeral.",
    originality: "Moderate — uncommon as a mark, but category-adjacent.",
  },
  {
    id: "dynamic-core",
    file: "resilience-core-04-dynamic-core.svg",
    name: "Dynamic Core",
    family: "original",
    familyLabel: FAMILY_LABELS.original,
    phase: "1",
    tagline: "Motion, adaptability, directional intelligence.",
    narrative: "Unequal pathways around an offset core — energy and change.",
    grypsLink: "Adaptability fits remote ops; less tied to evidence honesty.",
    emotion: "Energetic, exploratory, slightly aggressive.",
    geometry: "Irregular diamond + three unequal wedges + tip node.",
    silhouette: "Offset starburst / propeller.",
    communicates: "Adaptability and directional motion.",
    distinctive: "Dominant NE ray + irregular core.",
    smallSizeRisk: "Short SE ray vanishes.",
    vsGrok: "No circular G construction.",
    genericRisk: "Star / compass / AI spark adjacency if rays equalise.",
    originality: "Moderate.",
  },
  {
    id: "reveal",
    file: "resilience-core-05-reveal.svg",
    name: "Reveal",
    family: "perception",
    familyLabel: FAMILY_LABELS.perception,
    phase: "1.5",
    tagline: "Hidden structure becomes visible.",
    narrative:
      "A dense field is cut open; a second structure appears in the aperture. Seeing what was not immediately visible — dependencies, vulnerabilities, opportunity.",
    grypsLink:
      "Core GRYPS act: make latent connectivity structure readable without pretending the whole field is known.",
    emotion: "Insightful, precise, quietly powerful.",
    geometry: "Rhomboid slab with evenodd window + inner bar.",
    silhouette: "Angled panel with a luminous cut.",
    communicates: "Awareness — revealing hidden structure in complexity.",
    distinctive: "Cut-window + revealed inner form; strong negative space.",
    smallSizeRisk: "Window may collapse at 16px if margins are thin.",
    vsGrok: "Planar cut, not circular G + blade.",
    genericRisk: "Could lean ‘portal’ or fintech card if too rounded — keep angular.",
    originality: "High — uncommon metaphor for connectivity brands.",
    shortlist: true,
  },
  {
    id: "sightline",
    file: "resilience-core-06-sightline.svg",
    name: "Sightline",
    family: "perception",
    familyLabel: FAMILY_LABELS.perception,
    phase: "1.5",
    tagline: "Orientation where visibility is limited.",
    narrative:
      "A horizon beam crossed by an off-centre tick and aperture — a surveying instrument, not a compass rose. Knowing where you stand and what you can see.",
    grypsLink:
      "Latitude-first place reading; orientation before provider choice; quiet operational confidence.",
    emotion: "Oriented, calm, exact.",
    geometry: "Thick horizontal beam + vertical tick + stroked aperture.",
    silhouette: "Asymmetric crosshair / theodolite mark.",
    communicates: "Orientation and situational awareness under uncertainty.",
    distinctive: "Off-centre aperture on a heavy cross — instrument character.",
    smallSizeRisk: "Aperture ring can vanish; cross may read as plus.",
    vsGrok: "Orthogonal instrument, not orbital G.",
    genericRisk: "Plus-sign / targeting reticle if aperture is lost.",
    originality: "High if aperture holds; medium if it becomes a plain cross.",
    shortlist: true,
  },
  {
    id: "breach-path",
    file: "resilience-core-07-breach-path.svg",
    name: "Breach Path",
    family: "continuity-resilience",
    familyLabel: FAMILY_LABELS["continuity-resilience"],
    phase: "1.5",
    tagline: "When one route fails, another still reaches the operation.",
    narrative:
      "An outer path is broken. An inner path continues to a terminus. Resilience as surviving a breach — not unbroken ornament.",
    grypsLink:
      "Documented redundancy and genuine path independence: continuity after a named failure, not assumed backup.",
    emotion: "Resilient, sober, operational.",
    geometry: "Broken outer polyline + continuing inner path + node.",
    silhouette: "Nested rectilinear routes with a deliberate gap.",
    communicates: "Continuity through disruption; resilience as surviving loss.",
    distinctive: "Visible break + surviving inner route — story in the silhouette.",
    smallSizeRisk: "Nested strokes can merge; gap must stay bold.",
    vsGrok: "Open rectilinear routes, not circular G.",
    genericRisk: "Circuit-board / maze icon if over-detailed.",
    originality: "High conceptually; execution must stay sparse.",
    shortlist: true,
  },
  {
    id: "reading",
    file: "resilience-core-08-reading.svg",
    name: "Reading",
    family: "intelligence",
    familyLabel: FAMILY_LABELS.intelligence,
    phase: "1.5",
    tagline: "Evidence bands met by a precision cursor.",
    narrative:
      "Staggered bands of unequal length — incomplete evidence layers — crossed by a vertical reading cursor. Intelligence as measurement, not magic.",
    grypsLink:
      "Resilience Signature as a deterministic reading; evidence classes; confidence without erasing unknowns.",
    emotion: "Analytical, trustworthy, instrument-like.",
    geometry: "Three unequal horizontal bars + vertical cursor + node.",
    silhouette: "Bar chart meeting a vernier — abstract instrument.",
    communicates: "Turning fragmented information into a precise reading.",
    distinctive: "Unequal bands + cursor — Signature-as-instrument.",
    smallSizeRisk: "Shortest band may disappear; can read as equaliser UI.",
    vsGrok: "No circular construction.",
    genericRisk: "Analytics / dashboard glyph if bands look too chart-like.",
    originality: "High for brand; watch ‘chart icon’ trap.",
    shortlist: true,
  },
  {
    id: "open-account",
    file: "resilience-core-09-open-account.svg",
    name: "Open Account",
    family: "intelligence",
    familyLabel: FAMILY_LABELS.intelligence,
    phase: "1.5",
    tagline: "What is unknown stays open.",
    narrative:
      "A squared frame refuses to close. A ledger block sits apart. Honesty is structural: the mark can stop without filling the gap with a score.",
    grypsLink:
      "Unknown architecture is an unknown — not a low score dressed as resilience. Withholding is part of the product ethic.",
    emotion: "Honest, disciplined, slightly austere.",
    geometry: "Open L-frame + corner node + separate ledger block.",
    silhouette: "Open square corner with a detached mass.",
    communicates: "Confidence that includes uncertainty; evidence honesty.",
    distinctive: "Deliberate non-closure + ledger — rare in tech marks.",
    smallSizeRisk: "Open corner can look unfinished or like a ‘C’.",
    vsGrok: "Squared open frame, not circular broken G.",
    genericRisk: "Corner-bracket UI chrome if ledger is weak.",
    originality: "Very high conceptually; risky if read as incomplete.",
  },
  {
    id: "alignment",
    file: "resilience-core-10-alignment.svg",
    name: "Alignment",
    family: "intelligence",
    familyLabel: FAMILY_LABELS.intelligence,
    phase: "1.5",
    tagline: "Fragments share one axis — a unified picture.",
    narrative:
      "Three irregular shards lean on a shared baseline. Independent evidence streams do not become one blob; they align into a readable picture.",
    grypsLink:
      "Multiple providers, evidence kinds, and constraints composing one operational picture without false fusion.",
    emotion: "Coherent, composed, intelligent.",
    geometry: "Three parallel shards + heavy baseline axis.",
    silhouette: "Slanted triad grounded on a bar.",
    communicates: "Structure found in complexity; unified operational picture.",
    distinctive: "Shared axis under irregular shards.",
    smallSizeRisk: "Shards merge into one wedge.",
    vsGrok: "No circular G; no piercing blade through a ring.",
    genericRisk: "Mountain / signal-bars adjacency.",
    originality: "Moderate–high.",
  },
  {
    id: "threshold",
    file: "resilience-core-11-threshold.svg",
    name: "Threshold",
    family: "possibility",
    familyLabel: FAMILY_LABELS.possibility,
    phase: "1.5",
    tagline: "Crossing into conditions where connectivity is not given.",
    narrative:
      "A peak crosses a hard horizontal threshold. Possibility beyond conventional operating envelopes — high-latitude, remote, autonomous.",
    grypsLink:
      "Place-first latitude constraints; operations where assumptions fail; exploration with discipline.",
    emotion: "Ambitious, exploratory, grounded.",
    geometry: "Horizon bar + triangular peak + tip node.",
    silhouette: "Mountain / peak over a baseline.",
    communicates: "Possibility and orientation at the edge of the envelope.",
    distinctive: "Peak piercing a threshold line with a tip node.",
    smallSizeRisk: "Reads as mountain / play-button / warning.",
    vsGrok: "No circular G.",
    genericRisk: "Mountain logo / outdoor brand / media ‘play’.",
    originality: "Low–moderate — strong metaphor, crowded silhouette class.",
  },
  {
    id: "clarity-cut",
    file: "resilience-core-12-clarity-cut.svg",
    name: "Clarity Cut",
    family: "perception",
    familyLabel: FAMILY_LABELS.perception,
    phase: "1.5",
    tagline: "A precise cut through density creates a readable channel.",
    narrative:
      "A solid field of complexity is opened by one exact channel; a node marks the reading. Intelligence as cutting through noise — not adding more lines.",
    grypsLink:
      "Deterministic Signature cutting through fragmented provider claims into one accountable reading.",
    emotion: "Clear, modern, confident.",
    geometry: "Square field with evenodd vertical channel + centre node.",
    silhouette: "Square with a bright slit and a centre bead.",
    communicates: "Finding clarity in complexity; precision.",
    distinctive: "Single channel through a dense field.",
    smallSizeRisk: "Becomes a square with a stripe; node may dominate.",
    vsGrok: "No circular G + diagonal blade.",
    genericRisk: "Pause button / flag / Japanese mon adjacency.",
    originality: "Moderate — simple and strong, but category-adjacent.",
  },
];

export const SHORTLIST_IDS: ResilienceCoreId[] = CONCEPTS.filter((c) => c.shortlist).map(
  (c) => c.id
);
