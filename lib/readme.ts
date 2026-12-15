import { themes } from "../themes";
import { wallHosts } from "./site";
import { store, type Wall } from "./store";
import { maxShown, version } from "./wall";

/** everything in the picture, without the profile pictures. ?theme= is for a readme with one for dark mode and one for light */
export async function readmeWall(wall: Wall) {
  const [signatures, total, waiting] = await Promise.all([
    store().entries(wall.ownerId, "shown", maxShown),
    store().count(wall.ownerId, "shown"),
    store().count(wall.ownerId, "waiting"),
  ]);
  const { login, signHere } = wall;
  return (asked: string | null) => {
    const id = asked && Object.hasOwn(themes, asked) ? asked : wall.theme;
    return { login, theme: themes[id] ?? themes.sticky, signatures, total, waiting, signHere };
  };
}

/** the copies github made of somebodys wall, for this readme. the address of a copy has the real one in it, in hex */
export function copies(html: string, login: string): { copy: string; theme: string | null }[] {
  const found = new Map<string, string | null>();
  for (const [copy, hex] of html.matchAll(/https:\/\/camo\.githubusercontent\.com\/[\da-f]+\/([\da-f]+)/g)) {
    const address = Buffer.from(hex, "hex").toString();
    if (!URL.canParse(address)) continue;
    const { host, pathname, searchParams } = new URL(address);
    if (wallHosts.includes(host) && pathname.toLowerCase() === `/u/${login.toLowerCase()}/wall.svg`) {
      found.set(copy, searchParams.get("theme"));
    }
  }
  return [...found].map(([copy, theme]) => ({ copy, theme }));
}

// none: there is no wall in the profile readme, unknown: github didnt answer
export type OnProfile = "new" | "old" | "none" | "unknown";

/** which wall github shows on the profile right now */
export async function onProfile(wall: Wall): Promise<OnProfile> {
  try {
    const { GITHUB_CLIENT_ID: id, GITHUB_CLIENT_SECRET: secret } = process.env;
    const readme = await fetch(`https://api.github.com/repos/${wall.login}/${wall.login}/readme`, {
      headers: {
        accept: "application/vnd.github.html+json",
        "user-agent": "sign-my-readme",
        // only public things, but github answers more often when it knows who asks
        ...(id && secret && { authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}` }),
      },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    });
    if (readme.status === 404) return "none";
    if (!readme.ok) return "unknown";
    const there = copies(await readme.text(), wall.login);
    if (!there.length) return "none";

    const newest = await readmeWall(wall);
    const same = await Promise.all(
      there.map(async ({ copy, theme }) => {
        const svg = await fetch(copy, { cache: "no-store", signal: AbortSignal.timeout(4000) }).then((r) => r.text());
        return svg.includes(`data-version="${version(newest(theme))}"`);
      }),
    );
    return same.every(Boolean) ? "new" : "old";
  } catch {
    return "unknown";
  }
}
