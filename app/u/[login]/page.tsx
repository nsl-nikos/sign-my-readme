import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SignForm } from "@/components/SignForm";
import { Wall } from "@/components/Wall";
import { currentUser } from "@/lib/session";
import { isLogin } from "@/lib/site";
import { store } from "@/lib/store";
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
  if (!wall) notFound();

  const user = await currentUser();
  const [signatures, total, mine] = await Promise.all([
    store().entries(wall.ownerId, "shown", maxShown),
    store().count(wall.ownerId, "shown"),
    user ? store().entry(wall.ownerId, user.id) : null,
  ]);

  return (
    <>
      <div className="intro">
        <h1>Sign the wall of {wall.login}</h1>
      </div>
      <SignForm owner={wall.login} user={user?.login ?? null} signed={mine?.status ?? null} />
      <section className="preview">
        <Wall login={wall.login} theme={themes[wall.theme] ?? themes.sticky} signatures={signatures} total={total} />
      </section>
    </>
  );
}
