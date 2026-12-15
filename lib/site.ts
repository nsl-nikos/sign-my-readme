export const site = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
// what people paste in their readme, can be another address of the same site (see .env.example)
const wallSite = (process.env.WALL_URL || site).replace(/\/$/, "");
// a readme can have either one
export const wallHosts = [site, wallSite].map((address) => new URL(address).host);
// seconds github keeps its copy of a wall before it asks for a new one
export const githubKeeps = 60;
export const repo = "https://github.com/nsl-nikos/sign-my-readme";
// a profile with a wall on it, linked under the example on the front page
export const realProfile = "https://github.com/nsl-nikos";

// letters, numbers and dashes, 39 at most. github has some old names that end in a dash
export const isLogin = (text: unknown): text is string =>
  typeof text === "string" && /^[a-z\d][a-z\d-]{0,38}$/i.test(text);

// where to go after the login, only pages on this site
export function safePath(next: string | null | undefined): string {
  if (!next?.startsWith("/")) return "/me";
  const url = new URL(next, site);
  return url.origin === new URL(site).origin ? url.pathname + url.search : "/me";
}

export const snippet = (login: string) => 
  `[![sign my readme](${wallSite}/u/${login}/wall.svg)](${wallSite}/u/${login})`;
