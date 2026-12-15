import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { inspect } from "node:util";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { fileStore } from "../lib/store/file";
import { postgresStore } from "../lib/store/postgres";
import type { Store } from "../lib/store/types";
import { watchWire } from "./wire";

const line = [[10, 10, 200, 100.5, 300, 50]];
const other = [[0, 0, 100, 100]];
let wire: Awaited<ReturnType<typeof watchWire>>;

// both have to do the same things, postgres runs in here without installing one
const kinds: Record<string, () => Promise<[Store, () => Promise<unknown>]>> = {
  async file() {
    const folder = await mkdtemp(path.join(tmpdir(), "walls-"));
    return [fileStore(folder), () => rm(folder, { recursive: true })];
  },
  async postgres() {
    const db = await PGlite.create();
    const schema = await readFile("db/schema.sql", "utf8");
    await db.exec(schema);
    // running it again on an existing database is fine
    await db.exec(schema);
    const server = new PGLiteSocketServer({ db, port: 0 });
    await server.start();
    const [host, port] = server.getServerConn().split(":");
    wire = await watchWire(host, Number(port));
    const store = postgresStore(`postgres://postgres@127.0.0.1:${wire.port}\n  /postgres`, { max: 1 });
    return [store, async () => (await store.close(), wire.stop(), await server.stop(), await db.close())];
  },
};

test("a broken address doesnt put the password in the logs", () => {
  let error: unknown;
  try {
    postgresStore("postgres://me:hunter2@host:port/postgres");
  } catch (e) {
    error = e;
  }
  expect(String(error)).toContain("DATABASE_URL");
  expect(inspect(error)).not.toContain("hunter2");
});

// an update can go live before the schema runs again
test("walls still open on a database without the sign_here column", async () => {
  const db = await PGlite.create();
  await db.exec(await readFile("db/schema.sql", "utf8"));
  await db.exec("alter table walls drop column sign_here");
  const server = new PGLiteSocketServer({ db, port: 0 });
  await server.start();
  const store = postgresStore(`postgres://postgres@${server.getServerConn()}/postgres`, { max: 1 });
  expect((await store.openWall({ id: 1, login: "ana" })).signHere).toBe(true);
  expect((await store.wall("ana"))?.signHere).toBe(true);
  await store.close();
  await server.stop();
  await db.close();
  // starting a database of its own takes a while
}, 30_000);

describe.each(Object.keys(kinds))("%s store", (kind) => {
  let store: Store;
  let stop: () => Promise<unknown>;
  beforeAll(async () => void ([store, stop] = await kinds[kind]()));
  afterAll(() => stop());

  const ana = { id: 1, login: "Ana" };
  const kit = { id: 2, login: "kit" };
  const bo = { id: 3_000_000_000, login: "bo" };

  test("opening a wall twice keeps it", async () => {
    expect(await store.openWall(ana)).toEqual({ ownerId: 1, login: "Ana", theme: "sticky", signHere: true });
    await store.setTheme(1, "neon");
    expect((await store.openWall(ana)).theme).toBe("neon");
  });

  test("the sign here spot can be turned off and on", async () => {
    await store.setSignHere(1, false);
    expect((await store.wall("ana"))?.signHere).toBe(false);
    expect((await store.openWall(ana)).signHere).toBe(false);
    await store.setSignHere(1, true);
    expect((await store.wall("ana"))?.signHere).toBe(true);
  });

  test("names work in any case", async () => {
    expect((await store.wall("aNA"))?.ownerId).toBe(1);
    expect(await store.wall("nobody")).toBeNull();
  });

  test("a signature waits, then shows", async () => {
    expect(await store.sign(1, kit, line, "waiting")).toBe(true);
    expect(await store.entries(1, "shown", 10)).toEqual([]);
    expect(await store.entries(1, "waiting", 10)).toMatchObject([{ signerId: 2, login: "kit", strokes: line }]);
    await store.setStatus(1, 2, "shown");
    expect(await store.count(1, "shown")).toBe(1);
    expect((await store.entry(1, 2))?.signedAt).toBeInstanceOf(Date);
  });

  test("signing again replaces the old one and waits again", async () => {
    await store.sign(1, kit, other, "waiting");
    expect(await store.entry(1, 2)).toMatchObject({ strokes: other, status: "waiting" });
    expect(await store.signedToday(2)).toBe(1);
  });

  test("newest first, and big github ids are fine", async () => {
    await new Promise((r) => setTimeout(r, 5));
    await store.sign(1, bo, line, "waiting");
    expect((await store.entries(1, "waiting", 10)).map((e) => e.signerId)).toEqual([bo.id, 2]);
    expect(await store.entries(1, "waiting", 1)).toHaveLength(1);
  });

  test("somebody hidden cant sign again, deleting the drawing doesnt help", async () => {
    await store.setStatus(1, 2, "hidden");
    expect(await store.sign(1, kit, line, "waiting")).toBe(false);
    await store.removeSignature(1, 2);
    expect(await store.entry(1, 2)).toMatchObject({ strokes: [], status: "hidden" });
    expect(await store.sign(1, kit, line, "waiting")).toBe(false);
  });

  test("everybody else can delete theirs", async () => {
    await store.removeSignature(1, bo.id);
    expect(await store.entry(1, bo.id)).toBeNull();
  });

  test("renames follow the id, a taken name goes to the new owner", async () => {
    await store.seen({ id: 2, login: "kitty" });
    expect((await store.entry(1, 2))?.login).toBe("kitty");
    await store.openWall({ id: 9, login: "ana" });
    expect((await store.wall("ana"))?.ownerId).toBe(9);
    await store.seen({ id: 1, login: "ana-old" });
    expect((await store.wall("ana-old"))?.ownerId).toBe(1);
  });

  test.runIf(kind === "postgres")("asks for one thing at a time, the way a page with a wall does", async () => {
    wire.seen.most = 0;
    await Promise.all([store.entries(1, "shown", 15), store.count(1, "shown"), store.entry(1, 2), store.wall("ana")]);
    expect(wire.seen.most).toBe(1);
  });

  test("deleting a wall takes the signatures with it", async () => {
    await store.deleteWall(1);
    expect(await store.wall("ana-old")).toBeNull();
    expect(await store.entry(1, 2)).toBeNull();
  });
});
