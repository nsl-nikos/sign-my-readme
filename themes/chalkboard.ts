import type { Theme } from "../lib/theme";

const board = "#24483c";

// specks in the color of the board, over the ink they look like the chalk skipped
const specks = Array.from({ length: 150 }, (_, i) => {
  const x = (i * 37.7) % 90;
  const y = (i * 61.3 + (i % 7) * 11) % 90;
  return `M${x.toFixed(1)} ${y.toFixed(1)}h${(0.5 + (i % 4) * 0.35).toFixed(1)}`;
}).join("");

export default {
  name: "Chalkboard",
  by: "nsl-nikos",
  pens: ["#f4f3ec", "#f4f3ec", "#ffe08a", "#ffb9c6", "#a9dcf5"],
  penWidth: 4,
  label: "#a9c4b7",
  tilt: 2,
  defs:
    `<pattern id="specks" width="90" height="90" patternUnits="userSpaceOnUse"><path stroke="${board}" stroke-width="1.1" d="${specks}"/></pattern>` +
    `<radialGradient id="dust"><stop stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`,
  // what the eraser left behind
  back: (width, height) =>
    `<rect width="${width}" height="${height}" rx="8" fill="#a8753f"/>` +
    `<rect x="9" y="9" width="${width - 18}" height="${height - 18}" rx="2" fill="${board}"/>` +
    `<ellipse cx="${width * 0.3}" cy="${height * 0.35}" rx="250" ry="80" fill="url(#dust)" transform="rotate(-9 ${width * 0.3} ${height * 0.35})"/>` +
    `<ellipse cx="${width * 0.74}" cy="${height * 0.68}" rx="230" ry="70" fill="url(#dust)" transform="rotate(7 ${width * 0.74} ${height * 0.68})"/>`,
  front: (width, height) =>
    `<rect x="9" y="9" width="${width - 18}" height="${height - 18}" fill="url(#specks)"/>`,
} satisfies Theme;
