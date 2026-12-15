import { renderWall, wallWidth } from "@/lib/wall";

// same as in a readme, an svg inside an <img>
export function Wall(props: Parameters<typeof renderWall>[0]) {
  const svg = renderWall(props);
  return (
    <img
      className="wall"
      width={wallWidth}
      height={Number(svg.match(/height="(\d+)"/)?.[1])}
      alt={`Signatures on the wall of ${props.login}`}
      src={`data:image/svg+xml,${encodeURIComponent(svg)}`}
    />
  );
}
