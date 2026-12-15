import type { NextRequest } from "next/server";
import { withAvatars } from "@/lib/avatar";
import { isLogin } from "@/lib/site";
import { store } from "@/lib/store";
import { maxShown, renderWall } from "@/lib/wall";
import { themes } from "@/themes";

export async function GET(request: NextRequest, { params }: { params: Promise<{ login: string }> }) {
  const { login } = await params;
  const wall = isLogin(login) ? await store().wall(login) : null;
  if (!wall) return new Response("no wall here", { status: 404 });

  const [signatures, total, waiting] = await Promise.all([
    store().entries(wall.ownerId, "shown", maxShown).then(withAvatars),
    store().count(wall.ownerId, "shown"),
    store().count(wall.ownerId, "waiting"),
  ]);
  // ?theme= so a readme can have one for dark mode and one for light
  const asked = request.nextUrl.searchParams.get("theme") ?? "";
  const id = Object.hasOwn(themes, asked) ? asked : wall.theme;

  const { signHere } = wall;
  const svg = renderWall({ login: wall.login, theme: themes[id] ?? themes.sticky, signatures, total, waiting, signHere });
  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      // github keeps its own copy for as long as this says, so a new signature takes up to 5 minutes
      "cache-control": "public, max-age=300, s-maxage=300, stale-while-revalidate=86400",
      "content-security-policy": "default-src 'none'; img-src data:; style-src 'unsafe-inline'",
      "x-content-type-options": "nosniff",
    },
  });
}
