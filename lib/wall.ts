import { fit, strokeLength, strokePath, type Box, type Stroke } from "./strokes";
import type { Spot, Theme } from "./theme";

export type Signature = { login: string; strokes: Stroke[] };

type Wall = {
  login: string;
  theme: Theme;
  // newest first
  signatures: Signature[];
  // how many are approved, can be more than what fits
  total?: number;
};

export const wallWidth = 840;
// 4 rows with the empty spot included, taller than that takes over the readme
export const maxShown = 15;

const columns = 4;
const spotWidth = 200;
const spotHeight = 138;
const edge = 20;
const footer = 26;
const font = "ui-sans-serif,system-ui,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";

// github shows this inside an <img>, so no scripts, no outside fonts or images, only css animations
export function renderWall({ login, theme, signatures, total = signatures.length }: Wall): string {
  // a removed drawing has no strokes
  const shown = signatures.filter((s) => s.strokes.length > 0).slice(0, maxShown);
  const more = total - shown.length;
  const count = shown.length + 1;
  const rows = Math.ceil(count / columns);
  const width = wallWidth;
  const height = edge * 2 + rows * spotHeight + (more > 0 ? footer : 0);

  const spotAt = (index: number, seed: string): Spot => {
    const row = Math.floor(index / columns);
    const inRow = row === rows - 1 ? count - row * columns : columns;
    const left = (width - inRow * spotWidth) / 2;
    return {
      x: left + (index % columns) * spotWidth + 8,
      y: edge + row * spotHeight + 6,
      width: spotWidth - 16,
      height: spotHeight - 12,
      index,
      random: (n) => hash(`${seed}/${n}`),
    };
  };

  const times = timeline(shown);
  const css: string[] = [];
  const body = shown.map((signature, index) => {
    const spot = spotAt(index, signature.login);
    const pen = theme.pens[Math.floor(spot.random(0) * theme.pens.length)];
    const lines = fit(signature.strokes, inkBox(spot)).map((stroke, i) => {
      const { from, to } = times.strokes[index][i];
      const name = `s${index}-${i}`;
      css.push(keyframes(name, times.starts[index], from, to));
      return `<path class="${name}" pathLength="1" d="${strokePath(stroke)}"/>`;
    });
    const ink = lines.join("");
    // opacity on the group, on the lines it would add up where they cross
    const glow = (theme.glow ?? [])
      .map(({ width, opacity }) => `<g stroke-width="${width}" opacity="${opacity}">${ink}</g>`)
      .join("");
    return (
      `<g${turn(spot, theme)}>${theme.spot?.(spot) ?? ""}` +
      `<g class="ink" stroke="${pen}">${glow}${ink}</g>` +
      label(spot, signature.login, theme) +
      `</g>`
    );
  });

  const empty = spotAt(shown.length, `${login}/empty`);
  const line = empty.y + empty.height * 0.6;
  body.push(
    `<g${turn(empty, theme)}>${theme.spot?.(empty) ?? ""}` +
      `<g fill="none" stroke="${theme.label}" stroke-width="2" stroke-linecap="round">` +
      `<path d="M${empty.x + 24} ${line - 14}l10 10m0-10l-10 10"/>` +
      `<path stroke-opacity=".6" d="M${empty.x + 44} ${line}H${empty.x + empty.width - 22}"/></g>` +
      label(empty, "sign here", theme) +
      `</g>`,
  );

  if (more > 0) {
    body.push(
      `<text x="${width / 2}" y="${height - edge - 4}" text-anchor="middle" font-size="14" fill="${theme.label}">and ${more} more</text>`,
    );
  }

  const title = `Signatures on the wall of ${login}`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escape(title)}" font-family="${font}">` +
    `<title>${escape(title)}</title>` +
    `<style>.ink{fill:none;stroke-width:${theme.penWidth ?? 3};stroke-linecap:round;stroke-linejoin:round}` +
    // the gap is longer than the line, otherwise the round cap leaves a dot where the line starts
    // :where so this stays weaker than the names in keyframes(), it resets them otherwise
    `@media (prefers-reduced-motion:no-preference){:where(.ink) path{stroke-dasharray:1 2;animation:${times.total}s linear infinite}${css.join("")}}</style>` +
    (theme.defs ? `<defs>${theme.defs}</defs>` : "") +
    theme.back(width, height) +
    body.join("") +
    (theme.front?.(width, height) ?? "") +
    `</svg>`
  );
}

// the part of a spot the ink goes in, the name sits under it
const inkBox = (spot: Spot): Box => ({
  x: spot.x + 16,
  y: spot.y + 14,
  width: spot.width - 32,
  height: spot.height - 50,
});

function turn(spot: Spot, theme: Theme): string {
  if (!theme.tilt) return "";
  const angle = ((spot.random(1) * 2 - 1) * theme.tilt).toFixed(1);
  return ` transform="rotate(${angle} ${spot.x + spot.width / 2} ${spot.y + spot.height / 2})"`;
}

function label(spot: Spot, text: string, theme: Theme): string {
  const short = text.length > 22 ? text.slice(0, 21) + "…" : text;
  return `<text x="${spot.x + spot.width / 2}" y="${spot.y + spot.height - 13}" text-anchor="middle" font-size="14" fill="${theme.label}">${escape(short)}</text>`;
}

// the wall is always full. one signature at a time is wiped and signed again, then the next one
function timeline(signatures: Signature[]) {
  const pause = 0.9;
  const penUp = 0.12;
  const starts: number[] = [];
  const strokes: { from: number; to: number }[][] = [];
  let now = 1;
  for (const signature of signatures) {
    const lengths = signature.strokes.map(strokeLength);
    const length = lengths.reduce((a, b) => a + b, 0);
    const writing = Math.min(2.4, Math.max(0.8, length / 900));
    starts.push(now);
    now += 0.25;
    strokes.push(
      lengths.map((l) => {
        const from = now;
        const to = from + Math.max(0.05, (writing * l) / length);
        now = to + Math.min(penUp, 1.2 / lengths.length);
        return { from, to };
      }),
    );
    now += pause;
  }
  const total = Math.max(8, now + 1);
  const percent = (t: number) => (t / total) * 100;
  return {
    total: Number(total.toFixed(2)),
    starts: starts.map(percent),
    strokes: strokes.map((s) => s.map(({ from, to }) => ({ from: percent(from), to: percent(to) }))),
  };
}

function keyframes(name: string, wiped: number, from: number, to: number): string {
  const at = (n: number) => `${Number(n.toFixed(3))}%`;
  return (
    `.${name}{animation-name:${name}}` +
    `@keyframes ${name}{0%,${at(wiped)},${at(to)},100%{stroke-dashoffset:0}${at(wiped + 0.01)},${at(from)}{stroke-dashoffset:1.01}}`
  );
}

// fnv-1a, 0 to 1
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
