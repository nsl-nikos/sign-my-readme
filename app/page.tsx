import { Try } from "@/components/Try";
import { repo, snippet } from "@/lib/site";

export default async function Home({ searchParams }: { searchParams: Promise<{ login?: string }> }) {
  const { login } = await searchParams;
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
          Everyone gets their own wall. You put yours in your GitHub profile, the people who visit it click it and draw
          their name here, and once you approve it they are on your wall.
        </p>
      </div>
      <Try />
      <section className="steps">
        <h2>Get your own wall</h2>
        <ol>
          <li>
            <a className="main" href="/api/login?next=/me">
              Log in with GitHub
            </a>
            <span>Only your public profile, it can&apos;t touch your repos.</span>
          </li>
          <li>
            Paste the line you get in your profile readme, or in any project
            <code className="line">{snippet("your-name")}</code>
          </li>
          <li>Approve the signatures you like, nothing shows up before that.</li>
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
