import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { User } from "./store/types";

const name = "session";
const days = 30;

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (value && value.length >= 32) return value;
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET is missing or too short, see .env.example");
  return "only for your own machine";
}

const signature = (text: string) => createHmac("sha256", secret()).update(text).digest();

export function seal(user: User, now = Date.now()): string {
  const text = Buffer.from(
    JSON.stringify({ id: user.id, login: user.login, until: now + days * 24 * 60 * 60 * 1000 }),
  ).toString("base64url");
  return `${text}.${signature(text).toString("base64url")}`;
}

export function unseal(value: string | undefined, now = Date.now()): User | null {
  const [text, given] = value?.split(".") ?? [];
  if (!text || !given) return null;
  const expected = signature(text);
  const got = Buffer.from(given, "base64url");
  if (got.length !== expected.length || !timingSafeEqual(got, expected)) return null;
  const { id, login, until } = JSON.parse(Buffer.from(text, "base64url").toString());
  return until > now ? { id, login } : null;
}

export async function currentUser(): Promise<User | null> {
  return unseal((await cookies()).get(name)?.value);
}

export async function logIn(user: User) {
  (await cookies()).set(name, seal(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: days * 24 * 60 * 60,
  });
}

export async function logOut() {
  (await cookies()).delete(name);
}
