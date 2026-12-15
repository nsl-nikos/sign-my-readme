"use client";

import { Written } from "@/components/Written";

// half a signature, then the pen gives up
const lines = ["M92 168c30-20 52-78 38-92-14-8-24 40-14 72 8 22 30 14 44-14 8-18 16-28 24-24 10 6-14 54 4 56", "M214 160l12-8", "M246 146h.1"];

export default function Failed() {
  return (
    <>
      <div className="intro">
        <h1>The pen ran out</h1>
        <p>Something broke on our side and your page didn&apos;t load. Signatures that were already sent are safe.</p>
        <button className="main" onClick={() => location.reload()}>
          Try again
        </button>
      </div>
      <Written lines={lines} label="An unfinished signature">
        Not finished
      </Written>
    </>
  );
}
