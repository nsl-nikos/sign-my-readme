import type { Box } from "./strokes";

export type Spot = Box & {
  index: number;
  // 0 to 1, always the same for the same person so the wall doesnt shuffle on every load
  random: (n: number) => number;
};

export type Theme = {
  /** shown in the theme picker */
  name: string;
  /** your github name */
  by: string;
  /** pen colors, every signature gets one of them */
  pens: string[];
  /** pen width in px @default 3 */
  penWidth?: number;
  /** wider see-through lines behind the ink, widest first, for anything that shines */
  glow?: { width: number; opacity: number }[];
  /** color of the names under the signatures */
  label: string;
  /** most a signature can be turned, in degrees @default 0 */
  tilt?: number;
  /** gradients, patterns and anything else the functions below point to with url(#id) */
  defs?: string;
  /** svg behind everything */
  back: (width: number, height: number) => string;
  /** svg behind one signature, turns with it */
  spot?: (spot: Spot) => string;
  /** svg over everything, for texture. keep it light, the ink is under it */
  front?: (width: number, height: number) => string;
};
