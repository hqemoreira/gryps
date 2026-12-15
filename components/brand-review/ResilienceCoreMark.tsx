import type { CSSProperties } from "react";
import {
  ALIGNMENT_AXIS,
  ALIGNMENT_SHARDS,
  BREACH_INNER,
  BREACH_NODE,
  BREACH_OUTER_A,
  BREACH_OUTER_B,
  CLARITY_FIELD,
  CLARITY_NODE,
  CONVERGENCE_NODE,
  CONVERGENCE_PATHS,
  CONTINUITY_CENTERLINE,
  CONTINUITY_NODE,
  CONTINUITY_STROKE,
  DYNAMIC_CORE_PATHS,
  DYNAMIC_NODE,
  INTERLOCK_APERTURE,
  INTERLOCK_CLASP,
  INTERLOCK_LATCHES,
  OPEN_FRAME,
  OPEN_LEDGER,
  OPEN_NODE,
  RC_VIEWBOX,
  READING_BANDS,
  READING_CURSOR,
  READING_NODE,
  REVEAL_FIELD,
  REVEAL_INNER,
  SIGHTLINE_APERTURE,
  SIGHTLINE_BEAM,
  SIGHTLINE_TICK,
  THRESHOLD_LINE,
  THRESHOLD_NODE,
  THRESHOLD_PEAK,
  type ResilienceCoreId,
} from "@/components/brand-review/resilience-core-geometry";

type Props = {
  id: ResilienceCoreId;
  size?: number;
  color?: string;
  title?: string;
  className?: string;
  style?: CSSProperties;
};

/** Phase 1 / 1.5 review renderer — same geometry as docs/brand/*.svg */
export function ResilienceCoreMark({
  id,
  size = 64,
  color = "currentColor",
  title,
  className,
  style,
}: Props) {
  const label = title ?? `GRYPS concept — ${id}`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={RC_VIEWBOX}
      width={size}
      height={size}
      className={className}
      style={style}
      role="img"
      aria-label={label}
    >
      {id === "convergence" && (
        <g fill={color}>
          {CONVERGENCE_PATHS.map((d) => (
            <path key={d} d={d} />
          ))}
          <circle cx={CONVERGENCE_NODE.cx} cy={CONVERGENCE_NODE.cy} r={CONVERGENCE_NODE.r} />
        </g>
      )}
      {id === "interlock" && (
        <g fill={color}>
          <path fillRule="evenodd" d={`${INTERLOCK_CLASP} ${INTERLOCK_APERTURE}`} />
          {INTERLOCK_LATCHES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      )}
      {id === "continuity" && (
        <>
          <path
            d={CONTINUITY_CENTERLINE}
            fill="none"
            stroke={color}
            strokeWidth={CONTINUITY_STROKE}
            strokeLinejoin="miter"
            strokeLinecap="butt"
          />
          <circle cx={CONTINUITY_NODE.cx} cy={CONTINUITY_NODE.cy} r={CONTINUITY_NODE.r} fill={color} />
        </>
      )}
      {id === "dynamic-core" && (
        <g fill={color}>
          {DYNAMIC_CORE_PATHS.map((d) => (
            <path key={d} d={d} />
          ))}
          <circle cx={DYNAMIC_NODE.cx} cy={DYNAMIC_NODE.cy} r={DYNAMIC_NODE.r} />
        </g>
      )}
      {id === "reveal" && (
        <g fill={color}>
          <path fillRule="evenodd" d={REVEAL_FIELD} />
          <path d={REVEAL_INNER} />
        </g>
      )}
      {id === "sightline" && (
        <g fill={color}>
          <path d={SIGHTLINE_BEAM} />
          <path d={SIGHTLINE_TICK} />
          <circle
            cx={SIGHTLINE_APERTURE.cx}
            cy={SIGHTLINE_APERTURE.cy}
            r={SIGHTLINE_APERTURE.r}
            fill="none"
            stroke={color}
            strokeWidth={SIGHTLINE_APERTURE.sw}
          />
        </g>
      )}
      {id === "breach-path" && (
        <>
          <g
            fill="none"
            stroke={color}
            strokeLinecap="butt"
            strokeLinejoin="miter"
          >
            <path d={BREACH_OUTER_A} strokeWidth={14} />
            <path d={BREACH_OUTER_B} strokeWidth={14} />
            <path d={BREACH_INNER} strokeWidth={12} />
          </g>
          <circle cx={BREACH_NODE.cx} cy={BREACH_NODE.cy} r={BREACH_NODE.r} fill={color} />
        </>
      )}
      {id === "reading" && (
        <g fill={color}>
          {READING_BANDS.map((d) => (
            <path key={d} d={d} />
          ))}
          <path d={READING_CURSOR} />
          <circle cx={READING_NODE.cx} cy={READING_NODE.cy} r={READING_NODE.r} />
        </g>
      )}
      {id === "open-account" && (
        <>
          <path
            d={OPEN_FRAME}
            fill="none"
            stroke={color}
            strokeWidth={16}
            strokeLinecap="butt"
            strokeLinejoin="miter"
          />
          <circle cx={OPEN_NODE.cx} cy={OPEN_NODE.cy} r={OPEN_NODE.r} fill={color} />
          <path d={OPEN_LEDGER} fill={color} />
        </>
      )}
      {id === "alignment" && (
        <g fill={color}>
          {ALIGNMENT_SHARDS.map((d) => (
            <path key={d} d={d} />
          ))}
          <path d={ALIGNMENT_AXIS} />
        </g>
      )}
      {id === "threshold" && (
        <g fill={color}>
          <path d={THRESHOLD_LINE} />
          <path d={THRESHOLD_PEAK} />
          <circle cx={THRESHOLD_NODE.cx} cy={THRESHOLD_NODE.cy} r={THRESHOLD_NODE.r} />
        </g>
      )}
      {id === "clarity-cut" && (
        <g fill={color}>
          <path fillRule="evenodd" d={CLARITY_FIELD} />
          <circle cx={CLARITY_NODE.cx} cy={CLARITY_NODE.cy} r={CLARITY_NODE.r} />
        </g>
      )}
    </svg>
  );
}
