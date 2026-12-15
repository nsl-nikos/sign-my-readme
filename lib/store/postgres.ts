import postgres from "postgres";
import type { Stroke } from "../strokes";
import type { Entry, Status, Store, Wall } from "./types";

// sign_here came later, a database that didnt run the schema again doesnt have it
type WallRow = { owner_id: string; login: string; theme: string; sign_here?: boolean };
type EntryRow = { signer_id: string; signer_login: string; strokes: Stroke[]; status: Status; signed_at: Date };

// bigint comes back as text
const toWall = (row: WallRow): Wall => ({
  ownerId: Number(row.owner_id),
  login: row.login,
  theme: row.theme,
  signHere: row.sign_here ?? true,
});
const toEntry = (row: EntryRow): Entry => ({
  signerId: Number(row.signer_id),
  login: row.signer_login,
  strokes: row.strokes,
  status: row.status,
  signedAt: row.signed_at,
});

export function postgresStore(address: string, options: postgres.Options<{}> = {}): Store & { close(): Promise<void> } {
  // a copied address can come with a line break in it
  const url = address.replace(/\s+/g, "");
  // the error from new URL() has the whole address in it, password included, and that ends up in the logs
  if (!URL.canParse(url)) throw new Error("DATABASE_URL isnt a valid address, a symbol in the password can cause it");
  // encrypted unless its on this machine or the url says something else with ?sslmode=
  const { hostname, searchParams } = new URL(url);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
  if (!local && !searchParams.has("sslmode")) options = { ssl: "require", ...options };
  const sql = postgres(url, {
    max: 3,
    // the supabase pooler doesnt keep prepared statements, and hangs or mixes up the answers
    // when a connection gets a second query before the first one is done
    prepare: false,
    max_pipeline: 1,
    // only needed for array columns, there are none
    fetch_types: false,
    // seconds, an error is better than a page that loads forever
    query_timeout: 8,
    idle_timeout: 20,
    ...options,
  });

  // somebody else can take a github name after a rename, the newest login wins
  const freeLogin = (id: number, login: string) =>
    sql`update walls set login = null where lower(login) = lower(${login}) and owner_id <> ${id}`;

  return {
    async seen({ id, login }) {
      await freeLogin(id, login);
      await sql`update walls set login = ${login} where owner_id = ${id}`;
      await sql`update signatures set signer_login = ${login} where signer_id = ${id}`;
    },
    async openWall({ id, login }) {
      await freeLogin(id, login);
      const [row] = await sql<WallRow[]>`
        insert into walls (owner_id, login) values (${id}, ${login})
        on conflict (owner_id) do update set login = excluded.login
        returning *`;
      return toWall(row);
    },
    async wall(login) {
      const [row] = await sql<WallRow[]>`select * from walls where lower(login) = lower(${login})`;
      return row ? toWall(row) : null;
    },
    async setTheme(ownerId, theme) {
      await sql`update walls set theme = ${theme} where owner_id = ${ownerId}`;
    },
    async setSignHere(ownerId, on) {
      await sql`update walls set sign_here = ${on} where owner_id = ${ownerId}`;
    },
    async deleteWall(ownerId) {
      await sql`delete from walls where owner_id = ${ownerId}`;
    },
    async entries(ownerId, status, limit) {
      const rows = await sql<EntryRow[]>`
        select signer_id, signer_login, strokes, status, signed_at from signatures
        where owner_id = ${ownerId} and status = ${status}
        order by signed_at desc limit ${limit}`;
      return rows.map(toEntry);
    },
    async count(ownerId, status) {
      const [row] = await sql<{ count: number }[]>`
        select count(*)::int as count from signatures where owner_id = ${ownerId} and status = ${status}`;
      return row.count;
    },
    async entry(ownerId, signerId) {
      const [row] = await sql<EntryRow[]>`
        select signer_id, signer_login, strokes, status, signed_at from signatures
        where owner_id = ${ownerId} and signer_id = ${signerId}`;
      return row ? toEntry(row) : null;
    },
    async sign(ownerId, signer, strokes, status) {
      const rows = await sql`
        insert into signatures (owner_id, signer_id, signer_login, strokes, status)
        values (${ownerId}, ${signer.id}, ${signer.login}, ${sql.json(strokes)}, ${status})
        on conflict (owner_id, signer_id) do update
          set signer_login = excluded.signer_login, strokes = excluded.strokes, status = excluded.status, signed_at = now()
          where signatures.status <> 'hidden'
        returning signer_id`;
      return rows.length > 0;
    },
    async setStatus(ownerId, signerId, status) {
      await sql`update signatures set status = ${status} where owner_id = ${ownerId} and signer_id = ${signerId}`;
    },
    async removeSignature(ownerId, signerId) {
      await sql`delete from signatures where owner_id = ${ownerId} and signer_id = ${signerId} and status <> 'hidden'`;
      await sql`update signatures set strokes = '[]' where owner_id = ${ownerId} and signer_id = ${signerId}`;
    },
    async signedToday(signerId) {
      const [row] = await sql<{ count: number }[]>`
        select count(*)::int as count from signatures
        where signer_id = ${signerId} and signed_at > now() - interval '1 day'`;
      return row.count;
    },
    close: () => sql.end(),
  };
}
