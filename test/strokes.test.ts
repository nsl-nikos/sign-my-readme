import { describe, expect, test } from "vitest";
import demo from "../lib/demo.json";
import { bounds, cleanStrokes, fit, padHeight, padWidth, smooth, strokePath } from "../lib/strokes";

const wave = Array.from({ length: 400 }, (_, i) => [20 + i, 120 + Math.sin(i / 20) * 60]).flat();

describe("cleanStrokes", () => {
  test("keeps the shape with a lot less points", () => {
    const [line] = cleanStrokes([wave])!;
    expect(line.length).toBeLessThan(wave.length / 4);
    expect(line.slice(0, 2)).toEqual([20, 120]);
    expect(Math.abs(bounds([line]).height - bounds([wave]).height)).toBeLessThan(2);
  });

  test("cleaning twice changes nothing, the server gets what was on the screen", () => {
    const once = cleanStrokes([wave])!;
    expect(cleanStrokes(once)).toEqual(once);
  });

  test("points outside the pad end up on the edge", () => {
    const b = bounds(cleanStrokes([[-500, -500, 5000, 5000]])!);
    expect(b).toEqual({ x: 0, y: 0, width: padWidth, height: padHeight });
  });

  test.each([
    ["nothing", undefined],
    ["no lines", []],
    ["text", "M0 0"],
    ["text in a line", [["0", "0", "100", "100"]]],
    ["svg in a line", [[0, 0, "<script>", 100]]],
    ["a missing y", [[0, 0, 100]]],
    ["not a number", [[0, 0, NaN, 100]]],
    ["infinity", [[0, 0, Infinity, 100]]],
    ["a dot", [[50, 50]]],
    ["too many lines", Array.from({ length: 81 }, () => [0, 0, 100, 100])],
    ["too many points", [Array.from({ length: 20000 }, (_, i) => i % 200)]],
    ["a scribble over everything", [Array.from({ length: 3000 }, (_, i) => (i * i * 31) % 239)]],
  ])("%s is refused", (_, input) => {
    expect(cleanStrokes(input)).toBeNull();
  });

  test("the example signatures pass", () => {
    for (const { strokes } of demo) expect(cleanStrokes(strokes)).not.toBeNull();
  });
});

test("smooth keeps the ends and takes the shake out", () => {
  const shaky = Array.from({ length: 100 }, (_, i) => [i * 3, 100 + (i % 2 ? 2 : -2)]).flat();
  const line = smooth(shaky);
  expect(line.slice(0, 2)).toEqual(shaky.slice(0, 2));
  expect(line.slice(-2)).toEqual(shaky.slice(-2));
  expect(bounds([line.slice(8, -8)]).height).toBeLessThan(1);
  expect(smooth([50, 50])).toEqual([50, 50, 50, 50]);
});

test("fit centers and never goes out of the box", () => {
  const box = { x: 100, y: 50, width: 80, height: 40 };
  const b = bounds(fit([wave], box));
  expect(b.x).toBeGreaterThanOrEqual(99.9);
  expect(b.x + b.width).toBeLessThanOrEqual(180.1);
  expect(b.y + b.height / 2).toBeCloseTo(70, 0);
});

test("strokePath ends exactly on the last point", () => {
  const d = strokePath(cleanStrokes([wave])![0]);
  const numbers = (text: string) => (text.match(/-?(\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
  let [x, y] = numbers(d.split("c")[0]);
  for (const part of d.split("c").slice(1)) {
    const n = numbers(part);
    expect(n).toHaveLength(6);
    x += n[4];
    y += n[5];
  }
  expect(x).toBeCloseTo(wave.at(-2)!, 0);
  expect(y).toBeCloseTo(wave.at(-1)!, 0);
});
