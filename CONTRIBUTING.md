# Contributing

Themes are the easiest way in, but fixes and ideas are welcome too. For anything bigger open an issue first, so you don't build something that doesn't fit.

## Make a theme

1. `npm install`
2. Add a file in `themes/`, the file name is what goes in `?theme=` (lowercase letters and numbers)
3. `npm run dev` and open http://localhost:3000, your theme is in the list above the wall
4. Run `npm test`, it checks every theme
5. Run `npm run walls` to save its picture in `assets/`
6. Add it to the themes in the readme, copy one of the `<td>` blocks and add its `?theme=` to the line under them, and open a pull request with that picture in it

New files only show up after restarting `npm run dev`, changes in them right away.

A small one, `themes/blueprint.ts`:

```ts
import type { Theme } from "../lib/theme";

export default {
  name: "Blueprint",
  by: "your-github-name",
  pens: ["#ffffff", "#cfe4ff"],
  penWidth: 2.4,
  label: "#9fc3f5",
  defs: `<pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path fill="none" stroke="#fff" stroke-opacity=".13" d="M20 0H0V20"/></pattern>`,
  back: (width, height) =>
    `<rect width="${width}" height="${height}" rx="8" fill="#1c4f9c"/>` +
    `<rect width="${width}" height="${height}" rx="8" fill="url(#grid)"/>`,
} satisfies Theme;
```

Everything else a theme can do is in [`lib/theme.ts`](lib/theme.ts): something behind every signature (`spot`), a glow, a tilt, a texture on top.

### What to watch for

- GitHub shows the wall inside an `<img>`, so no scripts, no outside images and no fonts
- The wall gets taller with more signatures, use the `width` and `height` you are given
- `spot.random(n)` instead of `Math.random()`, otherwise the wall changes on every load
- No `filter` on the ink, the wall is always moving and blur makes it slow. Neon does its glow with wider lines
- The names have to be readable, check it on a phone too. They get bigger there by themselves

## Everything else

| Where | What |
|---|---|
| `lib/wall.ts` | draws the wall |
| `lib/strokes.ts` | checks and smooths the drawings |
| `lib/store/` | the database, and the json file used without one |
| `app/` | the pages and the GitHub login |

Changes in `lib/store/` go in both stores, the same tests run on each.
