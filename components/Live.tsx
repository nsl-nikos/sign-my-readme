"use client";

import { useEffect, useRef, useState } from "react";
import type { OnProfile } from "@/lib/readme";
import { githubKeeps } from "@/lib/site";

const key = "wall on my profile";
const seconds = 1000;

// stays on the screen until github shows the newest wall on the profile. nothing shows up when the wall isnt there
export function Live({ version, login }: { version: string; login: string }) {
  const [state, setState] = useState<"updating" | "slow" | "done" | null>(null);
  // github answered at least once that the wall is on the profile
  const there = useRef(false);

  useEffect(() => {
    const now = Date.now();
    const last = JSON.parse(sessionStorage.getItem(key) ?? "null");
    const changed = last?.login === login && last.version !== version;
    const at: number = changed ? now : last?.login === login ? last.at : 0;
    sessionStorage.setItem(key, JSON.stringify({ login, version, at }));
    if (changed && there.current) setState("updating");

    // github has a copy in every part of the world and we only see one of them, after this long they all ran out
    const allGone = at + (githubKeeps + 5) * seconds;
    let waited = there.current && changed;
    let timer: ReturnType<typeof setTimeout>;
    let left = false;

    const look = async () => {
      // the good news waits until somebody is looking
      if (document.hidden) return void (timer = setTimeout(look, 2 * seconds));
      const live: OnProfile = await fetch("/api/live")
        .then((r) => r.json())
        .then((answer) => answer.live)
        .catch(() => "unknown");
      if (left) return;
      // never there, or taken out of the readme while this page was open
      if (live === "none") {
        there.current = false;
        return setState(null);
      }
      if (live === "unknown" && !there.current) return;
      there.current = true;
      if (live === "new" && Date.now() >= allGone) {
        if (!waited) return setState(null);
        setState("done");
        timer = setTimeout(() => setState(null), 12 * seconds);
        return;
      }
      waited = true;
      const slow = Date.now() - now > 3 * githubKeeps * seconds;
      setState(slow ? "slow" : "updating");
      timer = setTimeout(look, (slow ? 20 : 5) * seconds);
    };
    look();
    return () => {
      left = true;
      clearTimeout(timer);
    };
  }, [version, login]);

  return (
    <div className="live" role="status">
      {state && (
        <p>
          <svg viewBox="0 0 44 24" aria-hidden="true" data-done={state === "done"}>
            <path
              key={state === "done" ? "tick" : "line"}
              pathLength="1"
              d={state === "done" ? "M12 13c3 2 5 4 7 7C22 13 27 7 34 3" : "M3 15c5-9 9-11 10-8s-5 11-1 11 7-12 11-11-3 11 1 11 7-11 10-10-1 9 7 6"}
            />
          </svg>
          {state === "updating" && "Updating your profile, it takes about a minute"}
          {state === "slow" && "GitHub still shows the old wall. Your changes are saved, it will catch up"}
          {state === "done" && (
            <span>
              Your profile is updated. <a href={`https://github.com/${login}`}>See it</a>
            </span>
          )}
        </p>
      )}
    </div>
  );
}
