import Link from "next/link";
import { Written } from "@/components/Written";

const lines = [
  "M190 66c-12 30-28 52-44 68 24 4 50 3 78-1",
  "M204 94c-2 32-5 62-9 94",
  "M318 72c-36-10-60 24-58 62 2 32 24 52 48 46 32-8 44-46 36-78-5-20-18-30-36-28",
  "M412 62c-12 32-28 56-44 72 26 4 52 2 80-3",
  "M424 92c-1 32-4 64-9 98",
];

export default function NotFound() {
  return (
    <>
      <div className="intro">
        <h1>Nobody signed here</h1>
        <p>
          This page doesn&apos;t exist, <Link href="/">go back to the front page</Link>.
        </p>
      </div>
      <Written lines={lines} label="404, written by hand">
        Page not found
      </Written>
    </>
  );
}
