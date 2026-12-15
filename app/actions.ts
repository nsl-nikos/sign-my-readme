"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { currentUser, logOut } from "@/lib/session";
import { isLogin } from "@/lib/site";
import { store, type Status } from "@/lib/store";
import { cleanStrokes } from "@/lib/strokes";
import { themes } from "@/themes";

const perDay = 40;

export type Sent = { status: Status } | { error: string };

export async function sendSignature(login: string, drawing: unknown): Promise<Sent> {
  const user = await currentUser();
  if (!user) return { error: "You got logged out. Log in and send it again." };
  const wall = isLogin(login) ? await store().wall(login) : null;
  if (!wall) return { error: "This wall doesn't exist anymore." };
  const strokes = cleanStrokes(drawing);
  if (!strokes) return { error: "That drawing is too small or too detailed. Clear it and try again." };
  if ((await store().signedToday(user.id)) >= perDay) {
    return { error: `You signed ${perDay} walls today, that's the most for one day.` };
  }
  const status = wall.ownerId === user.id ? "shown" : "waiting";
  if (!(await store().sign(wall.ownerId, user, strokes, status))) {
    return { error: `${wall.login} isn't taking signatures from you.` };
  }
  revalidatePath(`/u/${login}`);
  revalidatePath("/me");
  return { status };
}

export async function removeSignature(login: string) {
  const user = await currentUser();
  const wall = isLogin(login) ? await store().wall(login) : null;
  if (!user || !wall) return;
  await store().removeSignature(wall.ownerId, user.id);
  revalidatePath(`/u/${login}`);
}

// the ones below only ever touch the wall of whoever is logged in

export async function setStatus(signerId: number, status: Status) {
  const user = await currentUser();
  if (!user || !Number.isSafeInteger(signerId) || !["shown", "hidden"].includes(status)) return;
  await store().setStatus(user.id, signerId, status);
  revalidatePath("/me");
}

export async function setTheme(theme: string) {
  const user = await currentUser();
  if (!user || !Object.hasOwn(themes, theme)) return;
  await store().setTheme(user.id, theme);
  revalidatePath("/me");
}

export async function setSignHere(on: boolean) {
  const user = await currentUser();
  if (!user || typeof on !== "boolean") return;
  await store().setSignHere(user.id, on);
  revalidatePath("/me");
}

export async function deleteWall() {
  const user = await currentUser();
  if (user) await store().deleteWall(user.id);
  redirect("/");
}

export async function leave() {
  await logOut();
  redirect("/");
}
