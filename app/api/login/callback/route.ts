import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { logIn } from "@/lib/session";
import { isLogin, safePath, site } from "@/lib/site";
import { store } from "@/lib/store";

export async function GET(request: NextRequest) {
  const jar = await cookies();
  const saved = parse(jar.get("login")?.value);
  jar.delete({ name: "login", path: "/api/login" });

  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  if (!code || !saved || saved.state !== searchParams.get("state")) return failed();

  const token = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
    }),
  }).then((r) => r.json());
  if (typeof token.access_token !== "string") return failed();

  // only used for this one request, the token isnt saved anywhere
  const profile = await fetch("https://api.github.com/user", {
    headers: { authorization: `Bearer ${token.access_token}`, "user-agent": "sign-my-readme" },
  }).then((r) => r.json());
  if (!Number.isSafeInteger(profile.id) || !isLogin(profile.login)) return failed();

  const user = { id: profile.id, login: profile.login };
  await store().seen(user);
  await logIn(user);
  return NextResponse.redirect(new URL(safePath(saved.next), site));
}

const failed = () => NextResponse.redirect(new URL("/?login=failed", site));

function parse(value: string | undefined): { state: string; next: string } | null {
  try {
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}
