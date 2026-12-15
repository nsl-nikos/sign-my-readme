// on your machine, without github keys, logging in only asks for a name. never in production
export const devLogin = process.env.NODE_ENV !== "production" && !process.env.GITHUB_CLIENT_ID;

export function fakeId(login: string): number {
  let id = 7;
  for (const c of login.toLowerCase()) id = (id * 31 + c.charCodeAt(0)) % 1_000_000_007;
  return id;
}
