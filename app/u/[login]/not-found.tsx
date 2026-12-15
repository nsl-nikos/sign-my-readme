import Link from "next/link";
import { Written } from "@/components/Written";

const lines = ["M246 92c6-34 50-50 76-28 26 24 2 50-18 66-12 10-14 18-14 30", "M289 182h.1"];

export default function NoWall() {
  return (
    <>
      <div className="intro">
        <h1>No wall here</h1>
        <p>
          Either the name is wrong or this person doesn&apos;t have one yet. If it&apos;s you,{" "}
          <Link href="/me" prefetch={false}>
            get your wall
          </Link>
          .
        </p>
      </div>
      <Written lines={lines} label="A question mark, written by hand">
        Nobody to sign for
      </Written>
    </>
  );
}
