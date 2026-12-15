"use client";

import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { padHeight, padWidth, smooth, strokePath, type Stroke } from "@/lib/strokes";

type Props = {
  strokes: Stroke[];
  onChange: (strokes: Stroke[]) => void;
  disabled?: boolean;
  // sits on the right, next to undo and clear
  children?: ReactNode;
};

// "sign here" and an arrow to the line, written with another pen
const hint = [
  "M22 26c-5-5-14-2-13 4 1 5 12 4 12 10 0 6-10 8-15 3",
  "M32 26c0 6-1 12 0 17",
  "M33 16l.6.6",
  "M55 28c-6-5-14 0-13 8 1 7 9 8 13 1M56 26c0 10 1 20-1 27-2 6-10 6-13 2",
  "M66 26c1 6 0 12 0 18M66 33c3-7 12-10 13-2 0 5 0 9 1 13",
  "M102 7c0 12-1 25-1 37M101 34c3-8 13-10 14-1 0 4 0 8 1 11",
  "M124 35c5 0 12-1 12-5 0-5-8-6-11 0-3 7 1 14 8 13 2 0 4-1 5-2",
  "M147 26c1 6 0 12 0 18M147 33c2-5 6-8 11-6",
  "M163 35c5 0 12-1 12-5 0-5-8-6-11 0-3 7 1 14 8 13 2 0 4-1 5-2",
  "M150 58c12 22 2 42-34 54",
  "M128 98c-5 5-9 10-13 14 7 1 13 2 19 4",
];

export function Pad({ strokes, onChange, disabled, children }: Props) {
  const [current, setCurrent] = useState<Stroke | null>(null);
  const drawing = useRef<{ pointer: number; points: Stroke } | null>(null);

  const add = (event: PointerEvent<SVGSVGElement>, points: Stroke) => {
    const box = event.currentTarget.getBoundingClientRect();
    // the browser groups fast moves in one event, without the ones in between curves come out with corners
    const moves = event.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const move of moves.length ? moves : [event.nativeEvent]) {
      const x = ((move.clientX - box.left) / box.width) * padWidth;
      const y = ((move.clientY - box.top) / box.height) * padHeight;
      const last = points.length;
      if (last && Math.hypot(x - points[last - 2], y - points[last - 1]) < 1) continue;
      points.push(x, y);
    }
    setCurrent([...points]);
  };

  const down = (event: PointerEvent<SVGSVGElement>) => {
    // one pen at a time, a palm on the screen is a second pointer
    if (disabled || drawing.current || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = { pointer: event.pointerId, points: [] };
    add(event, drawing.current.points);
  };
  const move = (event: PointerEvent<SVGSVGElement>) => {
    if (drawing.current?.pointer === event.pointerId) add(event, drawing.current.points);
  };
  const up = (event: PointerEvent<SVGSVGElement>) => {
    if (drawing.current?.pointer !== event.pointerId) return;
    onChange([...strokes, smooth(drawing.current.points)]);
    drawing.current = null;
    setCurrent(null);
  };

  const empty = strokes.length === 0 && !current;
  return (
    <div className="sheet">
      <svg
        className="pad"
        viewBox={`0 0 ${padWidth} ${padHeight}`}
        role="img"
        aria-label={empty ? "Empty signature box, draw in it with a mouse, pen or finger" : "Your signature"}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <path className="rule" d="M34 168l16 16m0-16l-16 16M66 184H570" />
        <g className="hint" data-gone={!empty} aria-hidden="true">
          {hint.map((d, i) => (
            <path key={d} pathLength="1" style={{ "--i": i } as CSSProperties} d={d} />
          ))}
        </g>
        {strokes.map((stroke, i) => (
          <path key={i} d={strokePath(stroke)} />
        ))}
        {current && <path d={strokePath(smooth(current))} />}
      </svg>
      <div className="under">
        <button className="link" disabled={empty || disabled} onClick={() => onChange(strokes.slice(0, -1))}>
          Undo
        </button>
        <button className="link" disabled={empty || disabled} onClick={() => onChange([])}>
          Clear
        </button>
        <div className="end">{children}</div>
      </div>
    </div>
  );
}
