import type { Theme } from "../lib/theme";

const papers = ["#ffe45c", "#ffb3c7", "#a5e3d0", "#b9d4ff"];

export default {
  name: "Sticky notes",
  by: "nsl-nikos",
  pens: ["#1c2a8c", "#1d1d24", "#b3202c"],
  label: "#4a4a55",
  tilt: 3,
  back: (width, height) => `<rect width="${width}" height="${height}" rx="10" fill="#e4e7ee"/>`,
  // the bottom right corner lifts a bit, thats what the shadow follows
  spot: ({ x, y, width, height, random }) => {
    const paper = papers[Math.floor(random(5) * papers.length)];
    const right = x + width;
    const bottom = y + height;
    return (
      `<path fill="#1d2340" fill-opacity=".16" d="M${x + 4} ${y + 8}H${right}L${right + 3} ${bottom + 1}Q${right - 60} ${bottom + 7} ${x + 4} ${bottom + 2}Z"/>` +
      `<path fill="${paper}" d="M${x} ${y}H${right}V${bottom - 5}Q${right - 60} ${bottom + 1} ${x} ${bottom}Z"/>` +
      `<path fill="#000" fill-opacity=".05" d="M${x} ${y}H${right}V${y + 13}H${x}Z"/>`
    );
  },
} satisfies Theme;
