import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Entry, Store, Wall } from "./types";

type Data = {
  // signHere came later, older files dont have it
  walls: (Omit<Wall, "signHere"> & { signHere?: boolean })[];
  signatures: (Omit<Entry, "signedAt"> & { ownerId: number; signedAt: string })[];
};

// everything in one json file, for running it on your machine without a database
export function fileStore(folder: string, first: Data = { walls: [], signatures: [] }): Store {
  const file = path.join(folder, "walls.json");
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  let queue: Promise<unknown> = Promise.resolve();

  // one at a time, two writes at once would lose one of them
  function use<T>(change: (data: Data) => T, save = true): Promise<T> {
    const run = queue.then(async () => {
      const text = await readFile(file, "utf8").catch(() => null);
      const data: Data = text ? JSON.parse(text) : structuredClone(first);
      const result = change(data);
      if (save) {
        await mkdir(folder, { recursive: true });
        await writeFile(file + ".new", JSON.stringify(data));
        await rename(file + ".new", file);
      }
      return result;
    });
    queue = run.catch(() => {});
    return run;
  }
  const read = <T>(get: (data: Data) => T) => use(get, false);

  const toWall = (wall: Data["walls"][number]): Wall => ({ ...wall, signHere: wall.signHere ?? true });
  const toEntry = ({ signerId, login, strokes, status, signedAt }: Data["signatures"][number]): Entry => ({
    signerId,
    login,
    strokes,
    status,
    signedAt: new Date(signedAt),
  });
  const freeLogin = (data: Data, id: number, login: string) => {
    for (const wall of data.walls) if (wall.ownerId !== id && same(wall.login, login)) wall.login = "";
  };

  return {
    seen: ({ id, login }) =>
      use((data) => {
        freeLogin(data, id, login);
        for (const wall of data.walls) if (wall.ownerId === id) wall.login = login;
        for (const s of data.signatures) if (s.signerId === id) s.login = login;
      }),
    openWall: ({ id, login }) =>
      use((data) => {
        freeLogin(data, id, login);
        let wall = data.walls.find((w) => w.ownerId === id);
        if (!wall) data.walls.push((wall = { ownerId: id, login, theme: "sticky" }));
        wall.login = login;
        return toWall(wall);
      }),
    wall: (login) =>
      read((data) => {
        const found = data.walls.find((w) => w.login && same(w.login, login));
        return found ? toWall(found) : null;
      }),
    setTheme: (ownerId, theme) =>
      use((data) => {
        for (const wall of data.walls) if (wall.ownerId === ownerId) wall.theme = theme;
      }),
    setSignHere: (ownerId, on) =>
      use((data) => {
        for (const wall of data.walls) if (wall.ownerId === ownerId) wall.signHere = on;
      }),
    deleteWall: (ownerId) =>
      use((data) => {
        data.walls = data.walls.filter((w) => w.ownerId !== ownerId);
        data.signatures = data.signatures.filter((s) => s.ownerId !== ownerId);
      }),
    entries: (ownerId, status, limit) =>
      read((data) =>
        data.signatures
          .filter((s) => s.ownerId === ownerId && s.status === status)
          .sort((a, b) => b.signedAt.localeCompare(a.signedAt))
          .slice(0, limit)
          .map(toEntry),
      ),
    count: (ownerId, status) =>
      read((data) => data.signatures.filter((s) => s.ownerId === ownerId && s.status === status).length),
    entry: (ownerId, signerId) =>
      read((data) => {
        const found = data.signatures.find((s) => s.ownerId === ownerId && s.signerId === signerId);
        return found ? toEntry(found) : null;
      }),
    sign: (ownerId, signer, strokes, status) =>
      use((data) => {
        const old = data.signatures.findIndex((s) => s.ownerId === ownerId && s.signerId === signer.id);
        if (old !== -1 && data.signatures[old].status === "hidden") return false;
        if (old !== -1) data.signatures.splice(old, 1);
        const signedAt = new Date().toISOString();
        data.signatures.push({ ownerId, signerId: signer.id, login: signer.login, strokes, status, signedAt });
        return true;
      }),
    setStatus: (ownerId, signerId, status) =>
      use((data) => {
        for (const s of data.signatures) if (s.ownerId === ownerId && s.signerId === signerId) s.status = status;
      }),
    removeSignature: (ownerId, signerId) =>
      use((data) => {
        const mine = (s: { ownerId: number; signerId: number }) => s.ownerId === ownerId && s.signerId === signerId;
        data.signatures = data.signatures.filter((s) => !mine(s) || s.status === "hidden");
        for (const s of data.signatures) if (mine(s)) s.strokes = [];
      }),
    signedToday: (signerId) =>
      read((data) => {
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        return data.signatures.filter((s) => s.signerId === signerId && s.signedAt > yesterday).length;
      }),
  };
}
