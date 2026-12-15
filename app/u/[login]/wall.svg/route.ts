import type { NextRequest } from "next/server";
import { withAvatars } from "@/lib/avatar";
import { readmeWall } from "@/lib/readme";
import { githubKeeps, isLogin } from "@/lib/site";
import { store } from "@/lib/store";
import { renderWall } from "@/lib/wall";

export async function GET(request: NextRequest, { params }: { params: Promise<{ login: string }> }) {
  const { login } = await params;
  const wall = isLogin(login) ? await store().wall(login) : null;
  if (!wall) return new Response("no wall here", { status: 404 });

  const picture = (await readmeWall(wall))(request.nextUrl.searchParams.get("theme"));
  const svg = renderWall({ ...picture, signatures: await withAvatars(picture.signatures) });
  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      // only github keeps a copy. with another one on our side changes took twice as long to show up
      "cache-control": `public, max-age=${githubKeeps}`,
      "content-security-policy": "default-src 'none'; img-src data:; style-src 'unsafe-inline'",
      "x-content-type-options": "nosniff",
    },
  });
}
