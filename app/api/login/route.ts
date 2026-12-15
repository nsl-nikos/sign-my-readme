import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { devLogin, fakeId } from "@/lib/dev";
import { logIn } from "@/lib/session";
import { isLogin, safePath, site } from "@/lib/site";
import { store } from "@/lib/store";

export async function GET(request: NextRequest) {
  const next = safePath(request.nextUrl.searchParams.get("next"));

  if (devLogin) {
    const login = request.nextUrl.searchParams.get("as");
    if (!isLogin(login)) return devForm(next);
    const user = { id: fakeId(login), login };
    await store().seen(user);
    await logIn(user);
    return NextResponse.redirect(new URL(next, request.nextUrl));
  }

  const client = process.env.GITHUB_CLIENT_ID;
  if (!client) throw new Error("GITHUB_CLIENT_ID is missing, see .env.example");
  const state = randomBytes(24).toString("base64url");
  (await cookies()).set("login", JSON.stringify({ state, next }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/login",
    maxAge: 600,
  });
  // no scope, the public profile is enough
  const url = new URL("https://github.com/login/oauth/authorize");
  url.search = new URLSearchParams({
    client_id: client,
    redirect_uri: `${site}/api/login/callback`,
    state,
  }).toString();
  return NextResponse.redirect(url);
}

const devForm = (next: string) =>
  new NextResponse(
    `<!doctype html><title>dev login</title><body style="font:16px sans-serif;margin:40px">
    <form><p>No GitHub keys set, so pick any name. <b>demo</b> has a wall with signatures on it.</p>
    <input name="as" value="demo" aria-label="name" autofocus> <input type="hidden" name="next" value="${next.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}">
    <button>log in</button></form>`,
    { headers: { "content-type": "text/html; charset=utf-8" } },
  );
