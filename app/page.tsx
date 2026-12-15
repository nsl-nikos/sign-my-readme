import { Try } from "@/components/Try";
import { currentUser } from "@/lib/session";
import { repo, snippet } from "@/lib/site";

export default async function Home({ searchParams }: { searchParams: Promise<{ login?: string }> }) {
  const { login } = await searchParams;
  const loggedIn = Boolean(await currentUser());
  const start = loggedIn ? "/me" : "/api/login?next=/me";
  return (
    <>
      {login === "failed" && (
        <p className="error" role="alert">
          The GitHub login didn&apos;t go through. <a href="/api/login?next=/me">Try it again</a>
        </p>
      )}
      <div className="intro">
        <h1>A guestbook for your GitHub readme, signed by hand</h1>
        <p>
          You get your own wall for your GitHub profile. People who visit it click the wall and draw their name, and you
          pick who goes up.
        </p>
        <a className="main" href={start}>
          {loggedIn ? "Open your wall" : "Get your wall"}
        </a>
      </div>
      <Try loggedIn={loggedIn} />
      <section className="steps">
        <h2>Get your own wall</h2>
        <ol>
          <li>
            <a href={start}>Log in with GitHub</a>, it only reads your public profile and can&apos;t touch your repos
          </li>
          <li>
            Paste the line you get in your profile readme, or in any project
            <code className="line">{snippet("your-name")}</code>
          </li>
          <li>Approve the signatures you like, nothing shows up before that</li>
        </ol>
      </section>
      <section>
        <h2>Make a theme</h2>
        <p>
          A theme is one small file with the colors and the background. Copy one, change it and open a pull request,
          your GitHub name goes next to it in the list.{" "}
          <a href={`${repo}/blob/main/CONTRIBUTING.md`}>How themes work</a>
        </p>
      </section>
    </>
  );
}
