// a stroke is one pen line as x, y, x, y, ... in pad units
export type Stroke = number[];
export type Box = { x: number; y: number; width: number; height: number };

export const padWidth = 600;
export const padHeight = 240;

const maxStrokes = 80;
const maxRawPoints = 8000;
const maxPoints = 700;
const minLength = 40;

// used in the browser before sending and again on the server, so nothing in here trusts the input
export function cleanStrokes(input: unknown): Stroke[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > maxStrokes) return null;
  let raw = 0;
  const strokes: Stroke[] = [];
  for (const line of input) {
    if (!Array.isArray(line) || line.length < 2 || line.length % 2) return null;
    raw += line.length / 2;
    if (raw > maxRawPoints) return null;
    const points: number[] = [];
    for (let i = 0; i < line.length; i += 2) {
      if (!Number.isFinite(line[i]) || !Number.isFinite(line[i + 1])) return null;
      points.push(round(clamp(line[i], padWidth)), round(clamp(line[i + 1], padHeight)));
    }
    strokes.push(simplify(points, 0.8));
  }
  const total = strokes.reduce((sum, s) => sum + s.length / 2, 0);
  if (total > maxPoints) return null;
  // a dot or a tiny tick isnt a signature
  if (strokes.reduce((sum, s) => sum + strokeLength(s), 0) < minLength) return null;
  return strokes;
}

const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));
const round = (n: number) => Math.round(n * 10) / 10;

// drops the points that dont change the line (ramer-douglas-peucker), no recursion so long lines are fine
function simplify(p: number[], tolerance: number): number[] {
  const count = p.length / 2;
  if (count < 3) return p;
  const keep = new Uint8Array(count);
  keep[0] = keep[count - 1] = 1;
  const todo: [number, number][] = [[0, count - 1]];
  while (todo.length) {
    const [first, last] = todo.pop()!;
    let worst = tolerance;
    let index = -1;
    for (let i = first + 1; i < last; i++) {
      const d = distanceToSegment(p[i * 2], p[i * 2 + 1], p[first * 2], p[first * 2 + 1], p[last * 2], p[last * 2 + 1]);
      if (d > worst) {
        worst = d;
        index = i;
      }
    }
    if (index === -1) continue;
    keep[index] = 1;
    todo.push([first, index], [index, last]);
  }
  return p.filter((_, i) => keep[i >> 1]);
}

function distanceToSegment(x: number, y: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const length = dx * dx + dy * dy;
  const t = length ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / length)) : 0;
  return Math.hypot(x - ax - dx * t, y - ay - dy * t);
}

// takes the shake out of a mouse line: points every few units, then each one moves towards its neighbours
export function smooth(p: Stroke): Stroke {
  const step = 4;
  let line = [p[0], p[1]];
  let left = step;
  for (let i = 2; i < p.length; i += 2) {
    const length = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
    let at = left;
    for (; at <= length; at += step) {
      const t = at / length;
      line.push(p[i - 2] + (p[i] - p[i - 2]) * t, p[i - 1] + (p[i + 1] - p[i - 1]) * t);
    }
    left = at - length;
  }
  // the pen stops where it stopped, not at the last step
  line.push(p[p.length - 2], p[p.length - 1]);
  for (let pass = 0; pass < 4; pass++) {
    line = line.map((n, i) => (i < 2 || i >= line.length - 2 ? n : (line[i - 2] + 2 * n + line[i + 2]) / 4));
  }
  return line;
}

export function strokeLength(p: Stroke): number {
  let total = 0;
  for (let i = 2; i < p.length; i += 2) total += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
  return total;
}

export function bounds(strokes: Stroke[]): Box {
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const s of strokes) {
    for (let i = 0; i < s.length; i += 2) {
      left = Math.min(left, s[i]);
      right = Math.max(right, s[i]);
      top = Math.min(top, s[i + 1]);
      bottom = Math.max(bottom, s[i + 1]);
    }
  }
  return { x: left, y: top, width: right - left, height: bottom - top };
}

// moves and scales the strokes to sit in the middle of a box, small ones are never blown up past maxScale
export function fit(strokes: Stroke[], box: Box, maxScale = 1): Stroke[] {
  const b = bounds(strokes);
  const scale = Math.min(maxScale, box.width / Math.max(b.width, 1), box.height / Math.max(b.height, 1));
  const dx = box.x + (box.width - b.width * scale) / 2 - b.x * scale;
  const dy = box.y + (box.height - b.height * scale) / 2 - b.y * scale;
  return strokes.map((s) => s.map((n, i) => round(n * scale + (i % 2 ? dy : dx))));
}

// smooth curve through every point. the tangents account for how far apart the points are,
// after simplify they are uneven and a plain catmull-rom would overshoot
export function strokePath(p: Stroke): string {
  const count = p.length / 2;
  if (count === 1) return `M${p[0]} ${p[1]}h.1`;
  const gap = (i: number) => Math.max(0.01, Math.hypot(p[i * 2 + 2] - p[i * 2], p[i * 2 + 3] - p[i * 2 + 1]));
  const tangent = (i: number, axis: 0 | 1) => {
    const from = Math.max(0, i - 1);
    const to = Math.min(count - 1, i + 1);
    const length = (i > 0 ? gap(i - 1) : 0) + (i < count - 1 ? gap(i) : 0);
    return (p[to * 2 + axis] - p[from * 2 + axis]) / length;
  };
  let d = `M${p[0]} ${p[1]}`;
  let x = p[0];
  let y = p[1];
  for (let i = 0; i < count - 1; i++) {
    const third = gap(i) / 3;
    const nx = p[i * 2 + 2];
    const ny = p[i * 2 + 3];
    const numbers = [
      p[i * 2] + tangent(i, 0) * third - x,
      p[i * 2 + 1] + tangent(i, 1) * third - y,
      nx - tangent(i + 1, 0) * third - x,
      ny - tangent(i + 1, 1) * third - y,
      nx - x,
      ny - y,
    ].map(round);
    d += "c" + numbers.join(" ");
    // follow the rounded numbers, otherwise the error adds up along the line
    x = round(x + numbers[4]);
    y = round(y + numbers[5]);
  }
  return d.replace(/ -/g, "-").replace(/\b0\./g, ".");
}
