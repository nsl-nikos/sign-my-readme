import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { deleteWall, setSignHere, setStatus, setTheme } from "@/app/actions";
import { Avatar } from "@/components/Avatar";
import { Copy } from "@/components/Copy";
import { Live } from "@/components/Live";
import { Mine } from "@/components/Mine";
import { Wall } from "@/components/Wall";
import { withAvatars } from "@/lib/avatar";
import { currentUser } from "@/lib/session";
import { site, snippet } from "@/lib/site";
import { store, type Entry, type Status } from "@/lib/store";
import { bounds, strokePath } from "@/lib/strokes";
import { maxShown, version } from "@/lib/wall";
import { themes } from "@/themes";

export const metadata: Metadata = { title: "Your wall" };

const most = 60;

export default async function MyWall() {
  const user = await currentUser();
  if (!user) redirect("/api/login?next=/me");
  const wall = await store().openWall(user);
  const [waiting, shown, hidden, total, mine] = await Promise.all([
    store().entries(user.id, "waiting", most),
    store().entries(user.id, "shown", most),
    store().entries(user.id, "hidden", most),
    store().count(user.id, "shown"),
    store().entry(user.id, user.id),
  ]);

  const first = !mine && total === 0;
  const picture = {
    login: wall.login,
    theme: themes[wall.theme] ?? themes.sticky,
    signatures: await withAvatars(shown.slice(0, maxShown)),
    total,
    waiting: waiting.length,
    signHere: wall.signHere,
  };

  return (
    <>
      <div className="intro">
        <h1>Your wall</h1>
      </div>
      {first && (
        <p className="lead">Sign it yourself first, nobody likes to be the first one. Then put it in your readme.</p>
      )}
      <Mine login={wall.login} signed={mine?.status ?? null} first={first} />

      {(!first || waiting.length > 0) && (
        <section>
          <h2>{waiting.length ? `${waiting.length} waiting for you` : "Nobody is waiting"}</h2>
          {waiting.length ? (
            <List entries={waiting} actions={["shown", "hidden"]} />
          ) : (
            <p>
              New signatures land here first, and the wall in your readme says how many are waiting. Hiding one also
              stops that person from signing again.
            </p>
          )}
        </section>
      )}

      <section className="preview">
        <Wall {...picture} links />
        <div className="tabs" role="group" aria-label="Theme">
          {Object.entries(themes).map(([id, { name, by }]) => (
            <form key={id} action={setTheme.bind(null, id)}>
              <button aria-pressed={id === wall.theme} title={`by ${by}`}>
                {name}
              </button>
            </form>
          ))}
        </div>
        {/* with nobody on the wall the spot is all there is, so it stays */}
        {total > 0 && (
          <form action={setSignHere.bind(null, !wall.signHere)}>
            <button className="switch" role="switch" aria-checked={wall.signHere}>
              Show the &quot;sign here&quot; spot to visitors
            </button>
          </form>
        )}
        <p className="note">
          This is how it looks in your readme. People sign it on <a href={`/u/${wall.login}`}>{`${new URL(site).host}/u/${wall.login}`}</a>, you can send that
          link to anyone.
        </p>
      </section>

      <section>
        <h2>Put it in your readme</h2>
        <Copy text={snippet(wall.login)} />
        <p className="note">GitHub keeps a copy of the picture, so changes take about a minute to show up there.</p>
        <p className="note">
          No profile readme yet?{" "}
          <a href={`https://github.com/new?name=${wall.login}`}>Make a public repo named {wall.login}</a> with a readme in
          it, GitHub shows it on your profile.
        </p>
      </section>

      {shown.length > 0 && (
        <section>
          <h2>On the wall</h2>
          <List entries={shown} actions={["hidden"]} />
        </section>
      )}
      {hidden.length > 0 && (
        <section>
          <h2>Hidden</h2>
          <List entries={hidden} actions={["shown"]} />
        </section>
      )}

      <section>
        <details>
          <summary>Delete this wall</summary>
          <p>All {total + waiting.length + hidden.length} signatures go with it and the picture in your readme stops working.</p>
          <form action={deleteWall}>
            <button className="danger">Delete wall</button>
          </form>
        </details>
      </section>
      <Live version={version(picture)} login={wall.login} />
    </>
  );
}

const word = (from: Status, to: Status) => (to === "hidden" ? "Hide" : from === "waiting" ? "Approve" : "Show");

function List({ entries, actions }: { entries: Entry[]; actions: Status[] }) {
  return (
    <ul className="list">
      {entries.map((entry) => (
        <li key={entry.signerId}>
          <Drawing entry={entry} />
          <a className="person" href={`https://github.com/${entry.login}`}>
            <Avatar id={entry.signerId} login={entry.login} />
            {entry.login}
          </a>
          <div className="choose">
            {actions.map((status) => (
              <form key={status} action={setStatus.bind(null, entry.signerId, status)}>
                <button className={status === "shown" ? "main" : "plain"} aria-label={`${word(entry.status, status)} ${entry.login}`}>
                  {word(entry.status, status)}
                </button>
              </form>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Drawing({ entry }: { entry: Entry }) {
  if (!entry.strokes.length) return <p className="note">Deleted their drawing</p>;
  const { x, y, width, height } = bounds(entry.strokes);
  return (
    <svg
      className="drawing"
      viewBox={`${x - 6} ${y - 6} ${width + 12} ${height + 12}`}
      role="img"
      aria-label={`Signature of ${entry.login}`}
    >
      {entry.strokes.map((stroke, i) => (
        <path key={i} d={strokePath(stroke)} />
      ))}
    </svg>
  );
}
