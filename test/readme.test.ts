import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, afterEach, beforeAll, expect, test, vi } from "vitest";
import demo from "../lib/demo.json";
import { copies, onProfile, readmeWall } from "../lib/readme";
import { store, type Wall } from "../lib/store";
import { renderWall } from "../lib/wall";

// the way github writes it, the second part is the real address in hex
const camo = (address: string) => `https://camo.githubusercontent.com/0a1b2c/${Buffer.from(address).toString("hex")}`;
const ours = "http://localhost:3000/u/ana/wall.svg";

let folder: string;
let wall: Wall;
beforeAll(async () => {
  folder = await mkdtemp(path.join(tmpdir(), "readme-"));
  vi.stubEnv("DATABASE_URL", "");
  vi.stubEnv("DATA_DIR", folder);
  wall = await store().openWall({ id: 1, login: "ana" });
  await store().sign(1, { id: 2, login: "kit" }, demo[0].strokes, "shown");
});
afterEach(() => vi.unstubAllGlobals());
afterAll(() => rm(folder, { recursive: true }));

// github with this readme, and these pictures as its copies
const github = (html: string | null, pictures: Record<string, string> = {}) =>
  vi.stubGlobal("fetch", async (url: string) =>
    url.startsWith("https://api.github.com/") ? new Response(html, { status: html ? 200 : 404 }) : new Response(pictures[url]),
  );

test("finds the copies of this wall and nothing else", () => {
  const html = `<img src="${camo(ours)}"><source srcset="${camo(ours + "?theme=neon")}"><img src="${camo(ours)}">
    <img src="${camo("http://localhost:3000/u/kit/wall.svg")}"><img src="${camo("https://example.com/u/ana/wall.svg")}">
    <img src="${camo("not an address")}"><img src="https://example.com/a.png">`;
  expect(copies(html, "Ana")).toEqual([
    { copy: camo(ours), theme: null },
    { copy: camo(ours + "?theme=neon"), theme: "neon" },
  ]);
});

test("an old copy isnt up to date, the new one is", async () => {
  const before = renderWall((await readmeWall(wall))(null));
  github(`<img src="${camo(ours)}">`, { [camo(ours)]: before });
  expect(await onProfile(wall)).toBe("new");

  await store().sign(1, { id: 3, login: "bo" }, demo[1].strokes, "shown");
  expect(await onProfile(wall)).toBe("old");
  github(`<img src="${camo(ours)}">`, { [camo(ours)]: renderWall((await readmeWall(wall))(null)) });
  expect(await onProfile(wall)).toBe("new");
});

test("with one for light and one for dark mode both have to be new", async () => {
  const [light, dark] = [camo(ours + "?theme=sticky"), camo(ours + "?theme=neon")];
  const html = `<source srcset="${dark}"><img src="${light}">`;
  const now = await readmeWall(wall);
  github(html, { [light]: renderWall(now("sticky")), [dark]: renderWall(now("neon")) });
  expect(await onProfile(wall)).toBe("new");
  github(html, { [light]: renderWall(now("sticky")), [dark]: "<svg/>" });
  expect(await onProfile(wall)).toBe("old");
});

test("no wall in the readme isnt the same as no answer", async () => {
  github(null);
  expect(await onProfile(wall)).toBe("none");
  github("<p>hi</p>");
  expect(await onProfile(wall)).toBe("none");
  vi.stubGlobal("fetch", async () => new Response("too many requests", { status: 403 }));
  expect(await onProfile(wall)).toBe("unknown");
  vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
  expect(await onProfile(wall)).toBe("unknown");
});
