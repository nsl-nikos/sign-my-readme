import { footnote, layout, renderWall, visible } from "@/lib/wall";

type Props = Parameters<typeof renderWall>[0] & {
  // every signature opens the github profile of who made it
  links?: boolean;
};

// same picture as in a readme. links cant work inside an <img>, so they sit on top of it
export function Wall({ links, ...wall }: Props) {
  const signatures = visible(wall.signatures);
  const { width, height, spot } = layout(
    signatures.length,
    footnote(signatures.length, wall.total, wall.waiting),
    wall.signHere,
  );
  const percent = (part: number, of: number) => `${(part / of) * 100}%`;
  return (
    <div className="wall">
      <img
        width={width}
        height={height}
        alt={`Signatures on the wall of ${wall.login}`}
        src={`data:image/svg+xml,${encodeURIComponent(renderWall(wall))}`}
      />
      {links &&
        signatures.map(({ login }, index) => {
          const box = spot(index);
          return (
            <a
              key={login}
              href={`https://github.com/${login}`}
              title={login}
              aria-label={`${login} on GitHub`}
              style={{
                left: percent(box.x, width),
                top: percent(box.y, height),
                width: percent(box.width, width),
                height: percent(box.height, height),
              }}
            />
          );
        })}
    </div>
  );
}
