import type { ReactNode } from "react";

// made again for every page, so the fade in globals.css runs every time
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page">{children}</div>;
}
