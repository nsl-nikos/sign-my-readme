// draws the example wall in every theme to assets/, run it after changing a theme: npm run walls
import { mkdirSync, writeFileSync } from "node:fs";
import { runnerImport } from "vite";

const load = async (file) => (await runnerImport(file)).module;
const { renderWall } = await load("./lib/wall.ts");
const { themes } = await load("./themes/index.ts");
const { default: signatures } = await load("./lib/demo.json");

mkdirSync("assets", { recursive: true });
for (const [id, theme] of Object.entries(themes)) {
  const svg = renderWall({ login: "nsl-nikos", theme, signatures });
  writeFileSync(`assets/${id}.svg`, svg);
  console.log(`assets/${id}.svg ${(svg.length / 1024).toFixed(1)} KB`);
}
