import type { Stroke } from "../strokes";

// ids are github user ids, names can change
export type User = { id: number; login: string };
// signHere: the free spot at the end of the wall, the owner can turn it off
export type Wall = { ownerId: number; login: string; theme: string; signHere: boolean };
export type Status = "waiting" | "shown" | "hidden";
export type Entry = { signerId: number; login: string; strokes: Stroke[]; status: Status; signedAt: Date };

export interface Store {
  /** after every login, keeps the names up to date when somebody renames their account */
  seen(user: User): Promise<void>;
  /** makes the wall if there isnt one */
  openWall(user: User): Promise<Wall>;
  wall(login: string): Promise<Wall | null>;
  setTheme(ownerId: number, theme: string): Promise<void>;
  setSignHere(ownerId: number, on: boolean): Promise<void>;
  /** deletes the signatures on it too */
  deleteWall(ownerId: number): Promise<void>;
  /** newest first */
  entries(ownerId: number, status: Status, limit: number): Promise<Entry[]>;
  count(ownerId: number, status: Status): Promise<number>;
  entry(ownerId: number, signerId: number): Promise<Entry | null>;
  /** replaces the old signature of the same person, false when the owner hid them */
  sign(ownerId: number, signer: User, strokes: Stroke[], status: Status): Promise<boolean>;
  setStatus(ownerId: number, signerId: number, status: Status): Promise<void>;
  /** a hidden one only loses the drawing, so deleting it isnt a way around being hidden */
  removeSignature(ownerId: number, signerId: number): Promise<void>;
  /** how many walls this person signed in the last 24 hours */
  signedToday(signerId: number): Promise<number>;
}
