import { hash } from "./hash";
import { identicon } from "./identicon";
import { fit, strokeLength, strokePath, type Box, type Stroke } from "./strokes";
import type { Spot, Theme } from "./theme";

export type Signature = {
  login: string;
  strokes: Stroke[];
  // data url of the profile picture, an identicon is drawn without it
  avatar?: string;
};

type Wall = {
  login: string;
  theme: Theme;
  // newest first
  signatures: Signature[];
  // how many are approved, can be more than what fits
  total?: number;
  // how many the owner didnt look at yet, they see it on their own profile that way
  waiting?: number;
  // which one is signed again first
  first?: number;
  // the free spot at the end, its always there when nobody signed yet
  signHere?: boolean;
};

export const wallWidth = 840;
// 4 rows with the empty spot included, taller than that takes over the readme
export const maxShown = 15;

const columns = 4;
const spotWidth = 200;
const spotHeight = 138;
const edge = 20;
const footer = 30;
// how much bigger the names get on a phone
const maxBig = 1.7;
const font = "ui-sans-serif,system-ui,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";

// a deleted drawing has no strokes
export const visible = <T extends Signature>(signatures: T[]): T[] =>
  signatures.filter((s) => s.strokes.length > 0).slice(0, maxShown);

// the line under the signatures, empty when there is nothing to say
export function footnote(shown: number, total = shown, waiting = 0): string {
  const parts = [];
  if (total > shown) parts.push(`and ${total - shown} more`);
  if (waiting > 0) parts.push(`${waiting} waiting for approval`);
  return parts.join(", ");
}

// where everything sits, for this many signatures and the empty spot after them
export function layout(signatures: number, note = "", signHere = true) {
  const empty = signHere || signatures === 0;
  const count = signatures + (empty ? 1 : 0);
  const rows = Math.ceil(count / columns);
  return {
    empty,
    width: wallWidth,
    height: edge * 2 + rows * spotHeight + (note ? footer : 0),
    spot(index: number): Box {
      const row = Math.floor(index / columns);
      const inRow = row === rows - 1 ? count - row * columns : columns;
      const left = (wallWidth - inRow * spotWidth) / 2;
      return {
        x: left + (index % columns) * spotWidth + 8,
        y: edge + row * spotHeight + 6,
        width: spotWidth - 16,
        height: spotHeight - 12,
      };
    },
  };
}

// another one whenever the wall looks different, to tell an old copy from a new one.
// the profile pictures dont count, they can be missing for a moment
export function version({ theme, signatures, total = signatures.length, waiting, signHere = true }: Wall): string {
  const shown = visible(signatures);
  const note = footnote(shown.length, total, waiting);
  const { empty } = layout(shown.length, note, signHere);
  const looks = [theme.name, note, empty, shown.map(({ login, strokes }) => [login, strokes])];
  return hash(JSON.stringify(looks)).toString(36).slice(2);
}

// github shows this inside an <img>, so no scripts, no outside fonts or images, only css animations
export function renderWall(wall: Wall): string {
  const { login, theme, signatures, total = signatures.length, waiting, first, signHere } = wall;
  const shown = visible(signatures);
  const note = footnote(shown.length, total, waiting);
  const { width, height, spot: place, empty: hasEmpty } = layout(shown.length, note, signHere);
  const spotAt = (index: number, seed: string): Spot => ({
    ...place(index),
    index,
    random: (n) => hash(`${seed}/${n}`),
  });

  const times = timeline(shown, first);
  const css: string[] = [];
  // apart from the ink, so the texture of a theme doesnt cover the pictures
  const names: string[] = [];
  const body = shown.map((signature, index) => {
    const spot = spotAt(index, signature.login);
    const pen = theme.pens[Math.floor(spot.random(0) * theme.pens.length)];
    const lines = fit(signature.strokes, inkBox(spot)).map((stroke, i) => {
      const { from, to } = times.strokes[index][i];
      const name = `s${index}-${i}`;
      css.push(keyframes(name, times.starts[index], from, to, strokeLength(stroke) < 1));
      return `<path class="${name}" pathLength="1" d="${strokePath(stroke)}"/>`;
    });
    const ink = lines.join("");
    // opacity on the group, on the lines it would add up where they cross
    const glow = (theme.glow ?? [])
      .map(({ width, opacity }) => `<g stroke-width="${width}" opacity="${opacity}">${ink}</g>`)
      .join("");
    names.push(`<g${turn(spot, theme)}>${signer(spot, signature, theme)}</g>`);
    return `<g${turn(spot, theme)}>${theme.spot?.(spot) ?? ""}<g class="ink" stroke="${pen}">${glow}${ink}</g></g>`;
  });

  if (hasEmpty) {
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
  }

  if (note) {
    body.push(
      `<text class="who" style="--big:${maxBig}" x="${width / 2}" y="${height - edge - 4}" text-anchor="middle" font-size="14" fill="${theme.label}">${note}</text>`,
    );
  }

  const title = `Signatures on the wall of ${login}`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" data-version="${version(wall)}" role="img" aria-label="${escape(title)}" font-family="${font}">` +
    `<title>${escape(title)}</title>` +
    // on a phone the wall is under half its size, the names would be too small to read.
    // the picture grows less than the name, otherwise it covers the drawing
    `<style>.who{transform-box:fill-box;transform-origin:50% 100%}@media(max-width:560px){.who{transform:scale(var(--big))}.pic{transform-box:fill-box;transform-origin:100% 50%;transform:scale(.72)}}` +
    `.ink{fill:none;stroke-width:${theme.penWidth ?? 3};stroke-linecap:round;stroke-linejoin:round}` +
    // the gap is longer than the line, otherwise the round cap leaves a dot where the line starts
    // :where so this stays weaker than the names in keyframes(), it resets them otherwise
    `@media (prefers-reduced-motion:no-preference){:where(.ink) path{stroke-dasharray:1 2;animation:${times.total}s linear infinite}${css.join("")}}</style>` +
    `<defs><clipPath id="round" clipPathUnits="objectBoundingBox"><circle cx=".5" cy=".5" r=".5"/></clipPath>${theme.defs ?? ""}</defs>` +
    theme.back(width, height) +
    body.join("") +
    (theme.front?.(width, height) ?? "") +
    names.join("") +
    `</svg>`
  );
}

// the part of a spot the ink goes in, the name sits under it
const inkBox = (spot: Spot): Box => ({
  x: spot.x + 16,
  y: spot.y + 15,
  width: spot.width - 32,
  height: spot.height - 59,
});

function turn(spot: Spot, theme: Theme): string {
  if (!theme.tilt) return "";
  const angle = ((spot.random(1) * 2 - 1) * theme.tilt).toFixed(1);
  return ` transform="rotate(${angle} ${spot.x + spot.width / 2} ${spot.y + spot.height / 2})"`;
}

function label(spot: Spot, text: string, theme: Theme): string {
  return `<text class="who" style="--big:${maxBig}" x="${spot.x + spot.width / 2}" y="${spot.y + spot.height - 13}" text-anchor="middle" font-size="14" fill="${theme.label}">${escape(text)}</text>`;
}

// profile picture and name, centered together
function signer(spot: Spot, { login, avatar }: Signature, theme: Theme): string {
  const size = 24;
  const gap = 7;
  let name = login;
  while (textWidth(name) > spot.width - 24 - size - gap) name = name.replace(/…$/, "").slice(0, -1) + "…";
  const width = size + gap + textWidth(name);
  const x = Math.round(spot.x + (spot.width - width) / 2);
  const y = spot.y + spot.height - 30;
  const picture = avatar
    ? `<image class="pic" x="${x}" y="${y}" width="${size}" height="${size}" clip-path="url(#round)" href="${escape(avatar)}"/>`
    : `<g class="pic" clip-path="url(#round)">${identicon(login, x, y, size)}</g>`;
  const big = Math.min(maxBig, (spot.width - 12) / width).toFixed(2);
  return `<g class="who" style="--big:${big}">${picture}<text x="${x + size + gap}" y="${y + 17}" font-size="14" fill="${theme.label}">${escape(name)}</text></g>`;
}

// nothing to measure text with in here, close enough to look centered
const textWidth = (text: string) =>
  [...text].reduce((sum, c) => sum + (/[fijlrt1-]/.test(c) ? 4.6 : /[mwMW]/.test(c) ? 11.8 : /[A-Z]/.test(c) ? 9 : 7.7), 0);

// the wall is always full. one signature at a time is wiped and signed again, then the next one
function timeline(signatures: Signature[], first = 0) {
  const pause = 0.9;
  const penUp = 0.12;
  const starts: number[] = [];
  const strokes: { from: number; to: number }[][] = [];
  let now = 1;
  for (let turn = 0; turn < signatures.length; turn++) {
    const index = (turn + first) % signatures.length;
    const signature = signatures[index];
    const lengths = signature.strokes.map(strokeLength);
    const length = lengths.reduce((a, b) => a + b, 0);
    const writing = Math.min(2.4, Math.max(0.8, length / 900));
    starts[index] = now;
    now += 0.25;
    strokes[index] = lengths.map((l) => {
      const from = now;
      const to = from + Math.max(0.05, (writing * l) / length);
      now = to + Math.min(penUp, 1.2 / lengths.length);
      return { from, to };
    });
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

function keyframes(name: string, wiped: number, from: number, to: number, dot: boolean): string {
  const at = (n: number) => `${Number(n.toFixed(3))}%`;
  // a dot has no length to draw along, so it disappears and comes back when the pen gets there
  if (dot) {
    return (
      `.${name}{animation-name:${name}}` +
      `@keyframes ${name}{0%,${at(wiped)},${at(to)},100%{opacity:1}${at(wiped + 0.01)},${at(from)}{opacity:0}}`
    );
  }
  return (
    `.${name}{animation-name:${name}}` +
    `@keyframes ${name}{0%,${at(wiped)},${at(to)},100%{stroke-dashoffset:0}${at(wiped + 0.01)},${at(from)}{stroke-dashoffset:1.01}}`
  );
}

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
