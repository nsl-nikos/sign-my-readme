"use client";

import { useEffect, useState } from "react";
import signatures from "@/lib/demo.json";
import { realProfile } from "@/lib/site";
import { cleanStrokes, type Stroke } from "@/lib/strokes";
import { themes } from "@/themes";
import { Pad } from "./Pad";
import { mineKey } from "./SignForm";
import { Wall } from "./Wall";

// the last one makes room for the new one, so the wall doesnt grow and push the pad down
const others = signatures.slice(0, -1);

// the example wall on the front page and a pad to try it. nothing is sent before the button
export function Try({ loggedIn }: { loggedIn: boolean }) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [mine, setMine] = useState<Stroke[] | null>(null);
  const [theme, setTheme] = useState("sticky");

  // wait for the pen to stay up, otherwise the wall starts over after every line
  useEffect(() => {
    const timer = setTimeout(() => setMine(cleanStrokes(strokes)), 700);
    return () => clearTimeout(timer);
  }, [strokes]);

  const keep = () => {
    const clean = cleanStrokes(strokes);
    if (clean) sessionStorage.setItem(mineKey, JSON.stringify(clean));
    location.href = loggedIn ? "/me" : "/api/login?next=/me";
  };

  return (
    <>
      <div className="preview">
        <Wall
          login="you"
          theme={themes[theme]}
          signatures={mine ? [...others, { login: "you", strokes: mine }] : signatures}
          first={mine ? others.length : 0}
        />
        <div className="tabs" role="group" aria-label="Theme">
          {Object.entries(themes).map(([id, { name }]) => (
            <button key={id} aria-pressed={id === theme} onClick={() => setTheme(id)}>
              {name}
            </button>
          ))}
        </div>
        <p className="note">
          This is how it looks in your readme. The people on it are made up, here is{" "}
          <a href={realProfile}>one on a real profile</a>.
        </p>
      </div>
      <section>
        <h2>Try it</h2>
        <Pad strokes={strokes} onChange={setStrokes}>
          <button className="main" disabled={!mine} onClick={keep}>
            {loggedIn ? "Put it on my wall" : "Log in and put it on my wall"}
          </button>
        </Pad>
        <p className="note">Draw your name and it goes on the wall above. Nothing is sent unless you press the button.</p>
      </section>
    </>
  );
}
