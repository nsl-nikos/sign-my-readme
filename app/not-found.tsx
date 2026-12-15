import Link from "next/link";

export default function NotFound() {
  return (
    <div className="intro">
      <h1>No wall here</h1>
      <p>
        Either the name is wrong or this person doesn&apos;t have one yet. If it&apos;s you,{" "}
        <Link href="/me" prefetch={false}>
          open your wall
        </Link>
        .
      </p>
    </div>
  );
}
