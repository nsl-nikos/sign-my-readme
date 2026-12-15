import type { Theme } from "../lib/theme";

export default {
  name: "Neon",
  by: "nsl-nikos",
  pens: ["#ff6ad5", "#59e3ff", "#ffd75e", "#8dff9e"],
  penWidth: 2.6,
  glow: [
    { width: 18, opacity: 0.1 },
    { width: 11, opacity: 0.14 },
    { width: 6, opacity: 0.25 },
  ],
  label: "#a596c9",
  defs:
    `<pattern id="bricks" width="64" height="44" patternUnits="userSpaceOnUse"><rect width="64" height="44" fill="#1b1430"/>` +
    `<path fill="#241b3d" d="M1 1h62v20H1zM0 23h31v20H0zM33 23h31v20H33z"/></pattern>` +
    `<radialGradient id="light"><stop stop-color="#7d4dff" stop-opacity=".28"/><stop offset="1" stop-color="#7d4dff" stop-opacity="0"/></radialGradient>`,
  back: (width, height) => `<rect width="${width}" height="${height}" rx="8" fill="url(#bricks)"/>`,
  spot: ({ x, y, width, height }) =>
    `<ellipse cx="${x + width / 2}" cy="${y + height / 2 - 8}" rx="${width * 0.62}" ry="${height * 0.62}" fill="url(#light)"/>`,
} satisfies Theme;
