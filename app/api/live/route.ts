import { onProfile } from "@/lib/readme";
import { currentUser } from "@/lib/session";
import { store } from "@/lib/store";

// asked by the note on your wall page until the profile is up to date
export async function GET() {
  const user = await currentUser();
  const wall = user && (await store().wall(user.login));
  const live = wall && wall.ownerId === user.id ? await onProfile(wall) : "none";
  return Response.json({ live }, { headers: { "cache-control": "no-store" } });
}
