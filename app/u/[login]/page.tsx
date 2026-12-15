import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SignForm } from "@/components/SignForm";
import { Wall } from "@/components/Wall";
import { Loading } from "@/components/Written";
import { withAvatars } from "@/lib/avatar";
import { currentUser } from "@/lib/session";
import { isLogin } from "@/lib/site";
import { store, type User, type Wall as WallInfo } from "@/lib/store";
import { maxShown } from "@/lib/wall";
import { themes } from "@/themes";

type Props = { params: Promise<{ login: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { login } = await params;
  return isLogin(login) ? { title: `Sign the wall of ${login}` } : {};
}

export default async function SignPage({ params }: Props) {
  const { login } = await params;
  const wall = isLogin(login) ? await store().wall(login) : null;
  // outside of the Suspense, a page that already started cant be a 404 anymore
  if (!wall) notFound();

  const user = await currentUser();
  return (
    <>
      <div className="intro">
        <h1>Sign the wall of {wall.login}</h1>
      </div>
      {/* logged out its always the pad, so an empty paper can stand in for it. logged in it can be something else,
          and switching from one to the other looks broken */}
      {user ? (
        <Sign wall={wall} user={user} />
      ) : (
        <Suspense fallback={<Loading />}>
          <Sign wall={wall} user={null} />
        </Suspense>
      )}
    </>
  );
}

async function Sign({ wall, user }: { wall: WallInfo; user: User | null }) {
  const own = user?.id === wall.ownerId;
  const [signatures, total, waiting, mine] = await Promise.all([
    store().entries(wall.ownerId, "shown", maxShown).then(withAvatars),
    store().count(wall.ownerId, "shown"),
    store().count(wall.ownerId, "waiting"),
    user ? store().entry(wall.ownerId, user.id) : null,
  ]);

  return (
    <>
      {own && (
        <p className="lead">
          This one is yours. <a href="/me">{waiting ? `${waiting} waiting for you to approve` : "Open your wall page"}</a>
        </p>
      )}
      <SignForm owner={wall.login} user={user?.login ?? null} signed={mine?.status ?? null} own={own} />
      <section className="preview">
        <Wall
          login={wall.login}
          theme={themes[wall.theme] ?? themes.sticky}
          signatures={signatures}
          total={total}
          waiting={waiting}
          signHere={wall.signHere}
          links
        />
        {signatures.length > 0 && <p className="note">Click a signature to see who it is on GitHub.</p>}
        {!own && (
          <p className="note">
            Want a wall in your own readme? <a href="/">Get yours</a>
          </p>
        )}
      </section>
    </>
  );
}
