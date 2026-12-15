// the profile pictures go inside the svg, github doesnt load anything else from there
export async function avatar(id: number): Promise<string | undefined> {
  if (id < 0) return;
  try {
    const response = await fetch(avatarUrl(id, 48), {
      // asked again once a day, a new picture on github shows up here too
      next: { revalidate: 24 * 60 * 60 },
      signal: AbortSignal.timeout(2500),
    });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !/^image\/(png|jpeg|gif|webp)$/.test(type)) return;
    const data = Buffer.from(await response.arrayBuffer());
    if (data.length < 40_000) return `data:${type};base64,${data.toString("base64")}`;
  } catch {
    // the wall is fine without one, it draws an identicon
  }
}

export const avatarUrl = (id: number, size: number) => `https://avatars.githubusercontent.com/u/${id}?s=${size}&v=4`;

export const withAvatars = <T extends { signerId: number }>(entries: T[]) =>
  Promise.all(entries.map(async (entry) => ({ ...entry, avatar: await avatar(entry.signerId) })));
