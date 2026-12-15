"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// a line drawn over the top of the page from the click until the next page is there
export function PenLine() {
  const path = usePathname();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => setLeaving(false), [path]);

  useEffect(() => {
    const start = () => setLeaving(true);
    const stop = () => setLeaving(false);
    // <Link> loads the next page without leaving this one, beforeunload only knows about the rest
    const click = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a");
      if (!link || link.target || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (link.origin === location.origin && link.pathname !== location.pathname) start();
    };
    document.addEventListener("click", click);
    addEventListener("beforeunload", start);
    // back button, the browser shows the page the way it was left
    addEventListener("pageshow", stop);
    return () => {
      document.removeEventListener("click", click);
      removeEventListener("beforeunload", start);
      removeEventListener("pageshow", stop);
    };
  }, []);

  return (
    <svg className="pen-line" data-on={leaving} viewBox="0 0 1200 16" preserveAspectRatio="none" aria-hidden="true">
      <path
        pathLength="1"
        d="M-4 9c70-7 130 4 210 0s120-5 190 1 150 3 230-2 130 6 200 3 140-7 210-1 110 2 172-2"
      />
    </svg>
  );
}
