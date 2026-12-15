import demo from "../demo.json";
import { fakeId } from "../dev";
import { fileStore } from "./file";
import { postgresStore } from "./postgres";
import type { Store } from "./types";

export type * from "./types";

// kept on globalThis so next dev doesnt open new connections on every reload
const kept = globalThis as { wallStore?: Store };

export function store(): Store {
  return (kept.wallStore ??= pick());
}

function pick(): Store {
  const { DATABASE_URL, DATA_DIR, NODE_ENV } = process.env;
  if (DATABASE_URL) return postgresStore(DATABASE_URL);
  if (DATA_DIR) return fileStore(DATA_DIR);
  if (NODE_ENV === "production") throw new Error("DATABASE_URL is missing, see .env.example");

  // a wall to look at on the first run, log in as demo to approve the waiting ones
  const ownerId = fakeId("demo");
  return fileStore(".data", {
    walls: [{ ownerId, login: "demo", theme: "sticky" }],
    signatures: demo.map(({ login, strokes }, i) => ({
      ownerId,
      signerId: fakeId(login),
      login,
      strokes,
      status: i < 2 ? "waiting" : "shown",
      signedAt: new Date(Date.UTC(2026, 0, 30 - i)).toISOString(),
    })),
  });
}
