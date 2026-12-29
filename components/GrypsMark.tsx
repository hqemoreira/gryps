/**
 * Reveal — GRYPS product brand mark.
 * A dense field with a precise cut; a second structure appears in the aperture.
 * Source concept: docs/brand/resilience-core-05-reveal.svg (Phase 1.5).
 * Flat vector, monochrome-first. Square 32×32 artboard.
 */

export type GrypsMarkVariant = "micro" | "core" | "display";

type MarkTone = "screen" | "print";

function resolveVariant(size: number, variant?: GrypsMarkVariant): GrypsMarkVariant {
  if (variant) return variant;
  if (size <= 24) return "micro";
  if (size >= 40) return "display";
  return "core";
}

/** Square artboard — favicon / OG / nav share one viewBox. */
export const ARTBOARD = 32;
/** @deprecated Prefer ARTBOARD; kept for callers that cropped the old Orbital G. */
export const SQUARE_VIEWBOX = { x: 0, y: 0, size: ARTBOARD } as const;

/**
 * Production geometry (32×32), derived from the 128×128 exploration SVG.
 * Micro enlarges the aperture and inner bar so the cut remains legible at 16px.
 */
export function revealField(variant: GrypsMarkVariant): string {
  if (variant === "micro") {
    return "M3.2 5.2 L28.8 3.2 L30.2 26.8 L4.6 28.8 Z";
  }
  return "M4 6 L28 4 L29.5 26 L5.5 28 Z";
}

export function revealWindow(variant: GrypsMarkVariant): string {
  // Optical: micro aperture ~18% larger so the cut does not collapse at 16px.
  if (variant === "micro") {
    return "M9.2 8.6 L22.8 7 L24 20.8 L10.4 22.4 Z";
  }
  if (variant === "display") {
    return "M11.2 10.2 L21.2 8.8 L22.2 19.2 L12.2 20.6 Z";
  }
  return "M11 10 L21.5 8.5 L22.5 19.5 L12 21 Z";
}

export function revealInner(variant: GrypsMarkVariant): string {
  if (variant === "micro") {
    return "M12.6 10.8 L19.8 9.8 L20.8 18.6 L13.6 19.6 Z";
  }
  if (variant === "display") {
    return "M14.2 12.2 L17.8 11.8 L18.4 17.2 L14.8 17.6 Z";
  }
  return "M14 12 L18 11.5 L18.5 17.5 L14.5 18 Z";
}

export function revealCompound(variant: GrypsMarkVariant): string {
  return `${revealField(variant)} ${revealWindow(variant)}`;
}

/** Flat palette — no gradients (production Reveal constraint). */
export const MARK_PALETTE = {
  field: "#B3D1F8",
  inner: "#9FE2FD",
  fieldLight: "#0B5FBF",
  innerLight: "#0B7680",
  print: "#0B1220",
  printInner: "#0B5FBF",
  ogField: "#9EB6D4",
  ogInner: "#5EC8F0",
  tile: "#070B12",
} as const;

function RevealMark({
  variant,
  tone,
  animate,
}: {
  variant: GrypsMarkVariant;
  tone: MarkTone;
  animate: boolean;
}) {
  const p = MARK_PALETTE;
  const isPrint = tone === "print";
  const field = isPrint ? p.print : `var(--mark-g-mid, ${p.field})`;
  const inner = isPrint ? p.printInner : `var(--mark-line-head, ${p.inner})`;

  return (
    <>
      <path d={revealCompound(variant)} fill={field} fillRule="evenodd" />
      <path
        d={revealInner(variant)}
        fill={inner}
        className={animate ? "gryps-reveal-inner" : undefined}
      />
      {animate && (
        <style>{`
          @keyframes gryps-reveal-inner {
            0%, 100% { opacity: 0.82; }
            50% { opacity: 1; }
          }
          .gryps-reveal-inner { animation: gryps-reveal-inner 2.4s ease-in-out infinite; }
          @media (prefers-reduced-motion: reduce) {
            .gryps-reveal-inner { animation: none !important; opacity: 1; }
          }
        `}</style>
      )}
    </>
  );
}

/** On-screen brand mark (nav / footer / CTA). `size` is the mark height (= width). */
export function GrypsMark({
  size = 36,
  animate = false,
  variant,
}: {
  size?: number;
  animate?: boolean;
  variant?: GrypsMarkVariant;
}) {
  const v = resolveVariant(size, variant);
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${ARTBOARD} ${ARTBOARD}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="gryps-mark"
      style={{ display: "block", flexShrink: 0, overflow: "visible" }}
    >
      <RevealMark variant={v} tone="screen" animate={animate} />
    </svg>
  );
}

function GrypsMarkPrint({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${ARTBOARD} ${ARTBOARD}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: "block", flexShrink: 0 }}
    >
      <RevealMark variant="core" tone="print" animate={false} />
    </svg>
  );
}

/**
 * Company-document letterhead for Save as PDF / print.
 * Hidden on screen; in-flow top-left brand on the first printed page.
 */
export function GrypsPrintBrand({ subtitle = "Connectivity resilience" }: { subtitle?: string }) {
  return (
    <div className="gryps-print-letterhead" aria-hidden="true">
      <GrypsMarkPrint size={24} />
      <div className="gryps-print-letterhead-text">
        <span className="gryps-print-letterhead-wordmark">GRYPS</span>
        <span className="gryps-print-letterhead-sub">{subtitle}</span>
      </div>
    </div>
  );
}

/**
 * Static square mark for ImageResponse (favicon, apple icon, OG).
 * Satori-safe: solid fills only.
 */
export function GrypsIconSvg({ size = 24, bg = "#070B12" }: { size?: number; bg?: string }) {
  const v: GrypsMarkVariant = size <= 40 ? "micro" : "core";
  const p = MARK_PALETTE;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${ARTBOARD} ${ARTBOARD}`} fill="none">
      <rect x="0" y="0" width={ARTBOARD} height={ARTBOARD} rx={ARTBOARD * 0.18} fill={bg} />
      <path d={revealCompound(v)} fill={p.ogField} fillRule="evenodd" />
      <path d={revealInner(v)} fill={p.ogInner} />
    </svg>
  );
}

/** @deprecated Alias — Orbital G retired; Reveal is the product mark. */
export const OrbitalGIconSvg = GrypsIconSvg;
