import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { ResilienceCoreMark } from "@/components/brand-review/ResilienceCoreMark";
import {
  CONCEPTS,
  FAMILY_LABELS,
  FAMILY_ORDER,
  SHORTLIST_IDS,
  type ResilienceCoreId,
} from "@/components/brand-review/resilience-core-geometry";

export const metadata: Metadata = {
  title: "Brand mark review (local) — Phase 1.5 | GRYPS",
  robots: { index: false, follow: false },
};

const NAVY = "#070B12";
const INK = "#0B1220";
const PAPER = "#FFFFFF";
const BLUE = "#4FA8FF";
const SCALES = [16, 24, 32, 64, 128] as const;

function Wordmark({ color }: { color: string }) {
  return (
    <span
      style={{
        fontFamily: "var(--font-ui), system-ui, sans-serif",
        fontWeight: 700,
        fontSize: 15,
        letterSpacing: "0.12em",
        color,
        lineHeight: 1,
      }}
    >
      GRYPS
    </span>
  );
}

function Swatch({
  bg,
  fg,
  id,
  label,
  size = 64,
}: {
  bg: string;
  fg: string;
  id: ResilienceCoreId;
  label: string;
  size?: number;
}) {
  return (
    <div
      style={{
        background: bg,
        border: "1px solid #253347",
        borderRadius: 8,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        minHeight: 112,
        justifyContent: "center",
      }}
    >
      <ResilienceCoreMark id={id} size={size} color={fg} />
      <span style={{ fontSize: 11, color: fg === PAPER ? "#94A3B8" : "#64748B" }}>{label}</span>
    </div>
  );
}

function ConceptSection({ c }: { c: (typeof CONCEPTS)[number] }) {
  return (
    <section id={c.id} style={{ borderTop: "1px solid #1E293B", paddingTop: 36, marginTop: 40 }}>
      <header style={{ marginBottom: 20 }}>
        <p style={monoLabel}>
          {c.phase === "1.5" ? "Phase 1.5" : "Phase 1"} · {c.file}
          {c.shortlist ? " · Shortlist" : ""}
        </p>
        <h3 style={{ margin: "0 0 8px", fontSize: 24, fontWeight: 700, color: PAPER }}>{c.name}</h3>
        <p style={{ margin: 0, color: "#94A3B8", fontSize: 15 }}>{c.tagline}</p>
      </header>

      <div style={grid2}>
        <Swatch bg={PAPER} fg={INK} id={c.id} label="Black on white" />
        <Swatch bg={NAVY} fg={PAPER} id={c.id} label="White on dark navy" />
        <Swatch bg={NAVY} fg={BLUE} id={c.id} label="Electric blue on navy" />
        <Swatch bg={PAPER} fg={BLUE} id={c.id} label="Electric blue on white" />
      </div>

      <h4 style={h4}>Scale</h4>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 20,
          alignItems: "flex-end",
          background: "#0B1220",
          border: "1px solid #1E293B",
          borderRadius: 8,
          padding: 18,
        }}
      >
        {SCALES.map((s) => (
          <div key={s} style={{ textAlign: "center" }}>
            <div
              style={{
                width: Math.min(s + 20, 148),
                height: Math.min(s + 20, 148),
                display: "grid",
                placeItems: "center",
                background: NAVY,
                borderRadius: 6,
                marginBottom: 6,
              }}
            >
              <ResilienceCoreMark id={c.id} size={s} color={BLUE} />
            </div>
            <span style={{ fontSize: 11, color: "#64748B" }}>{s}px</span>
          </div>
        ))}
      </div>

      <h4 style={h4}>Lockup</h4>
      <div style={grid2}>
        <div style={{ ...panel, background: NAVY }}>
          <ResilienceCoreMark id={c.id} size={36} color={BLUE} />
          <span style={{ fontSize: 11, color: "#64748B", marginTop: 10 }}>Standalone</span>
        </div>
        <div style={{ ...panel, background: NAVY, flexDirection: "row", gap: 12 }}>
          <ResilienceCoreMark id={c.id} size={28} color={BLUE} />
          <Wordmark color={PAPER} />
        </div>
      </div>

      <dl
        style={{
          margin: "24px 0 0",
          display: "grid",
          gap: 12,
          fontSize: 14,
          lineHeight: 1.55,
          color: "#CBD5E1",
        }}
      >
        <Note title="Narrative" body={c.narrative} />
        <Note title="GRYPS connection" body={c.grypsLink} />
        <Note title="Emotional impression" body={c.emotion} />
        <Note title="Geometry" body={c.geometry} />
        <Note title="Silhouette" body={c.silhouette} />
        <Note title="Originality" body={c.originality} />
        <Note title="Small-size limits" body={c.smallSizeRisk} />
        <Note title="Vs Grok / Orbital G" body={c.vsGrok} />
        <Note title="Generic-tech risk" body={c.genericRisk} />
      </dl>
    </section>
  );
}

function Note({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <dt style={dt}>{title}</dt>
      <dd style={{ margin: 0 }}>{body}</dd>
    </div>
  );
}

const monoLabel: CSSProperties = {
  fontFamily: "var(--font-mono), monospace",
  fontSize: 11,
  letterSpacing: "0.12em",
  color: BLUE,
  margin: "0 0 8px",
  textTransform: "uppercase",
};

const h4: CSSProperties = {
  margin: "24px 0 12px",
  fontSize: 12,
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "#94A3B8",
};

const grid2: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
  gap: 12,
};

const panel: CSSProperties = {
  border: "1px solid #1E293B",
  borderRadius: 8,
  padding: 20,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 88,
};

const dt: CSSProperties = {
  fontFamily: "var(--font-mono), monospace",
  fontSize: 10,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: "#64748B",
  marginBottom: 4,
};

export default function BrandMarkReviewPage() {
  const byFamily = FAMILY_ORDER.map((family) => ({
    family,
    label: FAMILY_LABELS[family],
    items: CONCEPTS.filter((c) => c.family === family),
  }));

  const shortlist = CONCEPTS.filter((c) => c.shortlist);

  return (
    <main
      style={{
        minHeight: "100vh",
        background: NAVY,
        color: PAPER,
        fontFamily: "var(--font-ui), system-ui, sans-serif",
        padding: "48px 24px 120px",
      }}
    >
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        <p
          style={{
            fontFamily: "var(--font-mono), monospace",
            fontSize: 11,
            letterSpacing: "0.14em",
            color: "#F5B84A",
            margin: "0 0 12px",
            textTransform: "uppercase",
          }}
        >
          Local review only · not linked from public navigation · Phase 1.5 archive
        </p>
        <h1 style={{ margin: "0 0 12px", fontSize: 34, fontWeight: 700, letterSpacing: "-0.02em" }}>
          GRYPS identity — beyond the obvious
        </h1>
        <p
          style={{
            margin: "0 0 16px",
            padding: "10px 14px",
            borderRadius: 8,
            border: "1px solid #4FA8FF",
            background: "#0B1220",
            color: "#CBD5E1",
            fontSize: 14,
            lineHeight: 1.5,
            maxWidth: 720,
          }}
        >
          Phase 2 selected <strong style={{ color: PAPER }}>05 Reveal</strong> as the product mark
          (`components/GrypsMark.tsx`). This board remains the exploration archive — concepts are
          retained for history.
        </p>
        <p style={{ margin: "0 0 28px", color: "#94A3B8", maxWidth: 720, lineHeight: 1.65 }}>
          GRYPS is not fundamentally about connectivity. It is about understanding connectivity well
          enough to make better decisions when operations depend on it. Wordmark and palette
          unchanged.
        </p>

        <nav
          aria-label="Sections"
          style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 36 }}
        >
          {[
            ["#interpretation", "Interpretation"],
            ["#critique", "Critique of Phase 1"],
            ["#gallery", "All concepts"],
            ["#shortlist", "Shortlist"],
            ["#recommendation", "Recommendation"],
          ].map(([href, label]) => (
            <a key={href} href={href} style={chip}>
              {label}
            </a>
          ))}
        </nav>

        {/* ── Interpretation ── */}
        <section id="interpretation" style={section}>
          <h2 style={h2}>1 · Brand interpretation</h2>
          <p style={prose}>
            GRYPS is a non-commercial Nordic–Arctic research prototype that turns a site profile
            into a deterministic <strong style={{ color: PAPER }}>Resilience Signature</strong> — a
            scored, graded reading of documented connectivity, with unknowns kept visible. It does
            not sell airtime, certify coverage, or live-monitor RF. It makes fragmented orbital
            class, latitude, redundancy and evidence claims readable as one accountable assessment.
          </p>
          <p style={prose}>
            What it makes possible: shared language for a problem that is usually vendor checklists
            and folklore. What it helps people see: place constraints before provider choice;
            whether named paths are actually different; what is modelled vs measured vs unknown. The
            philosophy: <em>place first, evidence honest, same inputs same Signature</em>.
          </p>
          <p style={prose}>
            Emotional target:{" "}
            <strong style={{ color: PAPER }}>
              Intelligent · Capable · Precise · Resilient · Independent · Exploratory · Trustworthy
            </strong>
            . Quiet confidence, not aggressive futurism. The symbol should feel like an instrument
            for high-reliability remote operations — not a telecom logo, not an AI sparkle.
          </p>
          <ul style={{ ...prose, paddingLeft: 18 }}>
            <li>Seeing beyond the obvious</li>
            <li>Finding structure in complexity</li>
            <li>Maintaining continuity through uncertainty</li>
            <li>Turning intelligence into confidence</li>
            <li>Making remote operations more understandable</li>
          </ul>
        </section>

        {/* ── Critique ── */}
        <section id="critique" style={section}>
          <h2 style={h2}>2 · Critical reassessment of Phase 1</h2>
          <div style={{ display: "grid", gap: 16 }}>
            <Critique
              name="Convergence"
              verdict="Strong diagram, weak brand"
              body="Clearest product metaphor (multi-path → decision), but the silhouette is a familiar network hub. Ownability is limited: many telecom and cybersecurity marks use the same junction grammar. Keep as a control; do not crown it for originality."
            />
            <Critique
              name="Interlock"
              verdict="Drop from contention"
              body="Clasp / puzzle adjacency is too generic. Negative space helps, but the mark could belong to almost any ‘systems integration’ brand."
            />
            <Critique
              name="Continuity"
              verdict="Useful, numeral-risk"
              body="Engineered switchback is uncommon as a logo and fits operational persistence. Risks reading as a ‘2’ or circuit trace. Better as a continuity metaphor than as the sole identity."
            />
            <Critique
              name="Dynamic Core"
              verdict="Energy without depth"
              body="Motion is clear; emotional fit is more ‘startup aerospace’ than sober assessment instrument. Star/compass risk remains."
            />
          </div>
        </section>

        {/* ── Gallery ── */}
        <section id="gallery" style={section}>
          <h2 style={h2}>3 · Concept gallery</h2>
          <p style={{ ...prose, marginBottom: 24 }}>
            Twelve concepts across five families. Phase 1 kept for comparison. Phase 1.5 explores
            perception, breach-resilience, intelligence instruments and threshold/possibility —
            without forcing three routes or a central node.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
              gap: 10,
              marginBottom: 32,
            }}
          >
            {CONCEPTS.map((c) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                style={{
                  textDecoration: "none",
                  background: "#0B1220",
                  border: c.shortlist ? "1px solid #4FA8FF" : "1px solid #1E293B",
                  borderRadius: 8,
                  padding: 12,
                  textAlign: "center",
                  color: PAPER,
                }}
              >
                <ResilienceCoreMark id={c.id} size={48} color={BLUE} />
                <div style={{ marginTop: 8, fontSize: 12, fontWeight: 600 }}>{c.name}</div>
                <div style={{ fontSize: 10, color: "#64748B", marginTop: 2 }}>
                  {c.phase === "1.5" ? "1.5" : "1"}
                  {c.shortlist ? " · shortlist" : ""}
                </div>
              </a>
            ))}
          </div>

          {byFamily.map(({ family, label, items }) => (
            <div key={family} style={{ marginBottom: 8 }}>
              <h3 style={{ ...h2, fontSize: 18, marginTop: 28 }}>{label}</h3>
              {items.map((c) => (
                <ConceptSection key={c.id} c={c} />
              ))}
            </div>
          ))}
        </section>

        {/* ── Shortlist ── */}
        <section id="shortlist" style={section}>
          <h2 style={h2}>4 · Shortlist of five</h2>
          <p style={prose}>
            Selected for originality + emotional fit + GRYPS narrative — not for literal
            connectivity diagram quality. IDs: {SHORTLIST_IDS.join(", ")}.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: 12,
              margin: "20px 0 28px",
            }}
          >
            {shortlist.map((c) => (
              <div
                key={c.id}
                style={{
                  background: "#0B1220",
                  border: "1px solid #4FA8FF",
                  borderRadius: 10,
                  padding: 16,
                  textAlign: "center",
                }}
              >
                <ResilienceCoreMark id={c.id} size={72} color={BLUE} />
                <div style={{ marginTop: 10, fontWeight: 700 }}>{c.name}</div>
                <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 4 }}>{c.emotion}</div>
              </div>
            ))}
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr>
                  <th style={th}>Criterion</th>
                  {shortlist.map((c) => (
                    <th key={c.id} style={th}>
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    // Columns follow CONCEPTS shortlist order:
                    // Convergence · Reveal · Sightline · Breach Path · Reading
                    ["Originality / ownability", ["Med", "High", "High", "High", "High"]],
                    ["Distinctive silhouette", ["High", "High", "High", "High", "Med-High"]],
                    ["Emotional impact", ["Med", "High", "High", "High", "High"]],
                    ["GRYPS narrative depth", ["Med", "Highest", "High", "Highest", "Highest"]],
                    ["Standalone recognition", ["High", "High", "High", "Med-High", "High"]],
                    ["Simplicity / elegance", ["High", "High", "High", "Med", "High"]],
                    ["Monochrome", ["Exc", "Exc", "Exc", "Good", "Exc"]],
                    ["Small-size", ["Good", "Good", "Fair-Good", "Fair", "Fair-Good"]],
                  ] as const
                ).map(([criterion, scores]) => (
                  <tr key={criterion}>
                    <td style={td}>{criterion}</td>
                    {scores.map((s, i) => (
                      <td key={shortlist[i].id} style={td}>
                        {s}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ ...prose, marginTop: 16, fontSize: 13, color: "#64748B" }}>
            Shortlist columns: Convergence · Reveal · Sightline · Breach Path · Reading.
          </p>
        </section>

        {/* ── Recommendation ── */}
        <section id="recommendation" style={section}>
          <h2 style={h2}>5 · Recommended winner</h2>
          <div
            style={{
              display: "flex",
              gap: 24,
              alignItems: "flex-start",
              background: "#0B1220",
              border: "1px solid #4FA8FF",
              borderRadius: 12,
              padding: 28,
              marginBottom: 24,
              flexWrap: "wrap",
            }}
          >
            <ResilienceCoreMark id="reveal" size={96} color={BLUE} />
            <div style={{ flex: "1 1 280px" }}>
              <p style={monoLabel}>Primary recommendation · 05 Reveal</p>
              <p style={{ margin: "0 0 12px", color: "#CBD5E1", lineHeight: 1.65 }}>
                Reveal best matches the deeper GRYPS story:{" "}
                <strong style={{ color: PAPER }}>seeing what is not immediately visible</strong>. A
                dense field is cut open; structure appears in the aperture. That is closer to
                assessment intelligence than three lines meeting at a node. It is ownable, quiet,
                precise, and does not depend on connectivity-diagram grammar. It works as a brand
                personality — not a product schematic.
              </p>
              <p style={{ margin: 0, color: "#94A3B8", lineHeight: 1.6, fontSize: 14 }}>
                If Reveal’s window fails at favicon size in Phase 2 craft, promote{" "}
                <strong style={{ color: PAPER }}>Reading</strong> (Signature-as-instrument) or{" "}
                <strong style={{ color: PAPER }}>Breach Path</strong> (continuity after failure) —
                both carry more GRYPS narrative depth than Convergence.
              </p>
            </div>
          </div>

          <h3 style={{ ...h2, fontSize: 18 }}>Runner-up order</h3>
          <ol style={{ ...prose, paddingLeft: 20 }}>
            <li>
              <strong style={{ color: PAPER }}>Reveal</strong> — perception / hidden structure
            </li>
            <li>
              <strong style={{ color: PAPER }}>Reading</strong> — intelligence instrument /
              Signature metaphor
            </li>
            <li>
              <strong style={{ color: PAPER }}>Breach Path</strong> — resilience as surviving
              disruption
            </li>
            <li>
              <strong style={{ color: PAPER }}>Sightline</strong> — orientation under limited
              visibility
            </li>
            <li>
              <strong style={{ color: PAPER }}>Convergence</strong> — clear but category-common
            </li>
          </ol>

          <h3 style={{ ...h2, fontSize: 18, marginTop: 28 }}>Outstanding risks</h3>
          <ul style={{ ...prose, paddingLeft: 18 }}>
            <li>Reveal window margins need a micro-pass before 16px favicon use.</li>
            <li>Reading can tip into “analytics chart” if bands stay too literal.</li>
            <li>Breach Path density can become maze-like without further simplification.</li>
            <li>Sightline collapses to a plus-sign if the aperture ring is lost.</li>
            <li>No trademark / landscape clearance performed in this phase.</li>
            <li>
              Ultimate test unfinished until craft refinement: remove the name GRYPS — does the
              silhouette still feel like a recognisable brand?
            </li>
          </ul>

          <p style={{ margin: "32px 0 0", color: "#64748B", fontSize: 13 }}>
            Phase 1.5 archive. Phase 2 implemented{" "}
            <strong style={{ color: PAPER }}>05 Reveal</strong> in the local brand system — await
            explicit approval before production deploy.
          </p>
        </section>
      </div>
    </main>
  );
}

function Critique({ name, verdict, body }: { name: string; verdict: string; body: string }) {
  return (
    <div
      style={{
        background: "#0B1220",
        border: "1px solid #1E293B",
        borderRadius: 8,
        padding: 16,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <strong style={{ color: PAPER }}>{name}</strong>
        <span style={{ color: BLUE, fontSize: 13 }}>{verdict}</span>
      </div>
      <p style={{ margin: "8px 0 0", color: "#94A3B8", lineHeight: 1.55, fontSize: 14 }}>{body}</p>
    </div>
  );
}

const section: CSSProperties = {
  borderTop: "1px solid #1E293B",
  paddingTop: 36,
  marginTop: 8,
};

const h2: CSSProperties = {
  margin: "0 0 16px",
  fontSize: 26,
  fontWeight: 700,
  letterSpacing: "-0.02em",
};

const prose: CSSProperties = {
  margin: "0 0 14px",
  color: "#94A3B8",
  lineHeight: 1.65,
  fontSize: 15,
};

const chip: CSSProperties = {
  color: BLUE,
  fontSize: 13,
  textDecoration: "none",
  border: "1px solid #253347",
  borderRadius: 6,
  padding: "6px 10px",
};

const th: CSSProperties = {
  textAlign: "left",
  padding: "10px 12px",
  borderBottom: "1px solid #253347",
  color: "#94A3B8",
  fontWeight: 600,
  fontSize: 11,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  verticalAlign: "bottom",
};

const td: CSSProperties = {
  padding: "10px 12px",
  borderBottom: "1px solid #1E293B",
  color: "#CBD5E1",
  verticalAlign: "top",
};
