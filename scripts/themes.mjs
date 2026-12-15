// writes themes/index.ts from the files in themes/, so adding a theme is only adding a file
import { readdirSync, writeFileSync } from "node:fs";

const folder = new URL("../themes/", import.meta.url);
const ids = readdirSync(folder)
  .filter((file) => file.endsWith(".ts") && file !== "index.ts")
  .map((file) => file.slice(0, -3))
  .sort();

const bad = ids.find((id) => !/^[a-z][a-z0-9]*$/.test(id));
if (bad) {
  console.error(`themes/${bad}.ts: only lowercase letters and numbers in the file name`);
  process.exit(1);
}

writeFileSync(
  new URL("index.ts", folder),
  `// made by scripts/themes.mjs, dont edit\nimport type { Theme } from "../lib/theme";\n` +
    ids.map((id) => `import ${id} from "./${id}";\n`).join("") +
    `\nexport const themes: Record<string, Theme> = { ${ids.join(", ")} };\n`,
);
