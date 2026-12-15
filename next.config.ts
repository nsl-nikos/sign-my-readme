import type { NextConfig } from "next";

const { SITE_URL, WALL_URL } = process.env;
const wallHost = WALL_URL && SITE_URL && new URL(WALL_URL).host !== new URL(SITE_URL).host && new URL(WALL_URL).host;

export default {
  poweredByHeader: false,
  // next dev writes an AGENTS.md in the repo otherwise
  agentRules: false,
  experimental: { agentUpgrade: false },
  // a page that shows this one in a frame could trick people into clicking things
  headers: async () => [{ source: "/:path*", headers: [{ key: "x-frame-options", value: "DENY" }] }],
  // only the pictures stay on WALL_URL. the login comes back to SITE_URL, a drawing started on the other one would be lost
  redirects: async () =>
    wallHost
      ? [
          {
            source: "/:path((?!u/[^/]+/wall\\.svg$).*)",
            has: [{ type: "host", value: wallHost.replaceAll(".", "\\.") }],
            destination: `${SITE_URL!.replace(/\/$/, "")}/:path`,
            permanent: false,
          },
        ]
      : [],
} satisfies NextConfig;
