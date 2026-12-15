"use client";

import { useEffect, useState } from "react";
import signatures from "@/lib/demo.json";
import { cleanStrokes, type Stroke } from "@/lib/strokes";
import { themes } from "@/themes";
import { Pad } from "./Pad";
import { Wall } from "./Wall";

// the pad and the wall on the front page, nothing is sent anywhere
export function Try() {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [mine, setMine] = useState<Stroke[] | null>(null);
  const [theme, setTheme] = useState("sticky");

  // wait for the pen to stay up, otherwise the wall starts over after every line
  useEffect(() => {
    const timer = setTimeout(() => setMine(cleanStrokes(strokes)), 700);
    return () => clearTimeout(timer);
  }, [strokes]);

  return (
    <>
      <Pad strokes={strokes} onChange={setStrokes}>
        <span className="note">Only a try, this one isn&apos;t sent anywhere</span>
      </Pad>
      <section className="preview" aria-label="Example wall">
        <div className="tabs" role="group" aria-label="Theme">
          {Object.entries(themes).map(([id, { name }]) => (
            <button key={id} aria-pressed={id === theme} onClick={() => setTheme(id)}>
              {name}
            </button>
          ))}
        </div>
        <Wall
          login="you"
          theme={themes[theme]}
          signatures={mine ? [{ login: "you", strokes: mine }, ...signatures] : signatures}
        />
        <p className="note">This is how your wall looks in your readme. The people on it are made up.</p>
      </section>
    </>
  );
}
