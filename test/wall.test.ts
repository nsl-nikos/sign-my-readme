import { describe, expect, test } from "vitest";
import demo from "../lib/demo.json";
import { footnote, layout, maxShown, renderWall, version } from "../lib/wall";
import { themes } from "../themes";

const many = Array.from({ length: 40 }, (_, i) => ({ login: `person-${i}`, strokes: demo[i % demo.length].strokes }));
const height = (svg: string) => Number(svg.match(/height="(\d+)"/)![1]);

// every theme goes through these, new ones too
describe.each(Object.entries(themes))("%s", (id, theme) => {
  const svg = renderWall({ login: "ana", theme, signatures: demo });

  test("has everything filled in", () => {
    expect(theme.name).toBeTruthy();
    expect(theme.by).toMatch(/^[a-z\d][a-z\d-]*$/i);
    expect(theme.pens.length).toBeGreaterThan(0);
  });

  test("works inside an img on github", () => {
    expect(svg).not.toMatch(/<script|<foreignObject|<image|javascript:|\son\w+=/i);
    // the only link allowed is the svg namespace
    expect(svg.replace("http://www.w3.org/2000/svg", "")).not.toMatch(/https?:|@import|data:/);
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
  });

  test("tags are closed", () => {
    const open: string[] = [];
    for (const [, close, name, self] of svg.matchAll(/<(\/?)([a-z]+)[^>]*?(\/?)>/gi)) {
      if (close) expect(open.pop()).toBe(name);
      else if (!self) open.push(name);
    }
    expect(open).toEqual([]);
  });

  test("every url(#id) exists", () => {
    for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) expect(svg).toContain(`id="${ref}"`);
  });

  test("a full wall stays small", () => {
    expect(renderWall({ login: "ana", theme, signatures: many }).length).toBeLessThan(250_000);
  });

  test("works with nobody on it", () => {
    expect(renderWall({ login: "ana", theme, signatures: [] })).toContain("sign here");
  });
});

test("shows the newest ones and counts the rest", () => {
  const svg = renderWall({ login: "ana", theme: themes.sticky, signatures: many, total: 40 });
  expect(svg).toContain(">person-0<");
  expect(svg).not.toContain(`>person-${maxShown}<`);
  expect(svg).toContain(`and ${40 - maxShown} more`);
});

test("says how many are waiting, so the owner sees it on their own profile", () => {
  const wall = { login: "ana", theme: themes.sticky, signatures: demo };
  expect(renderWall({ ...wall, waiting: 2 })).toContain(">2 waiting for approval<");
  expect(renderWall({ ...wall, waiting: 0 })).not.toContain("waiting");
  expect(height(renderWall({ ...wall, waiting: 2 }))).toBeGreaterThan(height(renderWall(wall)));
  expect(footnote(15, 20, 3)).toBe("and 5 more, 3 waiting for approval");
});

test("a dot is animated too, it has no length to draw along", () => {
  const strokes = [[100, 100, 200, 100], [150, 60, 150, 60], [150, 50]];
  const svg = renderWall({ login: "ana", theme: themes.sticky, signatures: [{ login: "bo", strokes }] });
  expect(svg).toMatch(/@keyframes s0-0\{[^}]*stroke-dashoffset/);
  expect(svg).toMatch(/@keyframes s0-1\{[^}]*opacity/);
  expect(svg).toMatch(/@keyframes s0-2\{[^}]*opacity/);
});

test("the one that goes first is wiped before the others", () => {
  const svg = renderWall({ login: "ana", theme: themes.sticky, signatures: demo, first: 4 });
  const wiped = demo.map((_, i) => Number(svg.match(new RegExp(`@keyframes s${i}-0\\{0%,([\\d.]+)%`))![1]));
  expect(Math.min(...wiped)).toBe(wiped[4]);
});

test("grows by rows of 4, the empty spot included", () => {
  const at = (n: number) => height(renderWall({ login: "ana", theme: themes.sticky, signatures: many.slice(0, n) }));
  expect(at(0)).toBe(at(3));
  expect(at(4)).toBeGreaterThan(at(3));
});

test("the empty spot can be turned off, but not on a wall with nobody on it", () => {
  const wall = { login: "ana", theme: themes.sticky, signHere: false };
  expect(renderWall({ ...wall, signatures: demo })).not.toContain("sign here");
  expect(renderWall({ ...wall, signatures: [] })).toContain("sign here");
  // 4 fit in one row without it
  expect(height(renderWall({ ...wall, signatures: many.slice(0, 4) }))).toBe(height(renderWall({ ...wall, signatures: [] })));
});

test("the version changes when the wall looks different, and only then", () => {
  const wall = { login: "ana", theme: themes.sticky, signatures: demo };
  const others = [
    { ...wall, theme: themes.neon },
    { ...wall, signatures: demo.slice(1) },
    { ...wall, signatures: [{ ...demo[0], strokes: demo[1].strokes }, ...demo.slice(1)] },
    { ...wall, waiting: 1 },
    { ...wall, signHere: false },
  ];
  expect(new Set([wall, ...others].map(version)).size).toBe(others.length + 1);
  expect(version({ ...wall, waiting: 0, signatures: demo.map((s) => ({ ...s, avatar: "data:image/png;base64,AA" })) })).toBe(version(wall));
  expect(renderWall(wall)).toContain(`data-version="${version(wall)}"`);
});

test("deleted drawings are skipped", () => {
  const svg = renderWall({ login: "ana", theme: themes.sticky, signatures: [{ login: "gone", strokes: [] }] });
  expect(svg).not.toContain("gone");
});

test("profile pictures go inside the svg, without one its an identicon", () => {
  const avatar = "data:image/png;base64,iVBORw0KGgo=";
  const [first, second] = demo;
  const svg = renderWall({ login: "ana", theme: themes.sticky, signatures: [{ ...first, avatar }, second] });
  expect(svg.match(/<image /g)).toHaveLength(1);
  expect(svg).toContain(`href="${avatar}"`);
  expect(svg.match(/<g class="pic" clip-path/g)).toHaveLength(1);
});

test("long names are cut", () => {
  const login = "a".repeat(39);
  const svg = renderWall({ login: "ana", theme: themes.sticky, signatures: [{ login, strokes: demo[0].strokes }] });
  expect(svg).toMatch(/>a{10,20}…</);
});

test("the spots for the links dont overlap and stay on the wall", () => {
  for (const n of [1, 3, 4, 15]) {
    const { width, height, spot } = layout(n);
    const boxes = Array.from({ length: n + 1 }, (_, i) => spot(i));
    boxes.forEach((a, i) => {
      expect(a.x >= 0 && a.x + a.width <= width && a.y >= 0 && a.y + a.height <= height).toBe(true);
      for (const b of boxes.slice(i + 1)) {
        expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y).toBe(true);
      }
    });
  }
});

test("names are escaped", () => {
  const svg = renderWall({ login: "a", theme: themes.sticky, signatures: [{ login: '"><script>', strokes: demo[0].strokes }] });
  expect(svg).not.toContain("<script>");
});
