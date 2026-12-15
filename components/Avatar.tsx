import { avatarUrl } from "@/lib/avatar";
import { identicon } from "@/lib/identicon";

export function Avatar({ id, login }: { id: number; login: string }) {
  const made = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56">${identicon(login, 0, 0, 56)}</svg>`;
  return (
    <img
      className="avatar"
      width={28}
      height={28}
      alt=""
      loading="lazy"
      src={id < 0 ? `data:image/svg+xml,${encodeURIComponent(made)}` : avatarUrl(id, 56)}
    />
  );
}
