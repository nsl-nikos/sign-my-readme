import type { CSSProperties } from "react";
import { padHeight, padWidth } from "@/lib/strokes";

type Props = {
  // svg paths in pad units, written one after the other
  lines: string[];
  label: string;
  // starts over until the page is there
  loop?: boolean;
  children?: string;
};

// the same paper as the pad, with something already written on it
export function Written({ lines, label, loop, children }: Props) {
  return (
    <div className="sheet" role={loop ? "status" : undefined}>
      <svg className="pad written" data-loop={loop} viewBox={`0 0 ${padWidth} ${padHeight}`} role="img" aria-label={label}>
        <path className="rule" d="M34 168l16 16m0-16l-16 16M66 184H570" />
        {lines.map((d, i) => (
          // a dot has no length to draw along, it only shows up
          <path key={d} className={d.endsWith("h.1") ? "dot" : undefined} pathLength="1" style={{ "--i": i } as CSSProperties} d={d} />
        ))}
      </svg>
      <div className="under">
        <span className="note">{children}</span>
      </div>
    </div>
  );
}

const scribble =
  "M92 168c30-20 52-78 38-92-14-8-24 40-14 72 8 22 30 14 44-14 8-18 16-28 24-24 10 6-14 54 4 56 18 0 28-58 46-56 14 4-12 52 6 56 18 2 30-74 52-100 12-14 22-4 14 18-10 30-40 60-38 76 4 16 34-8 52-30 10-12 20-12 20 0 0 14-8 28 4 30 18 2 36-40 56-38 12 4-8 34 8 38 22 2 46-14 74-18";

export const Loading = () => (
  <Written lines={[scribble]} label="Loading" loop>
    One moment
  </Written>
);
