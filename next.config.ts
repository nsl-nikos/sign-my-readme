import type { NextConfig } from "next";

export default {
  poweredByHeader: false,
  // next dev writes an AGENTS.md in the repo otherwise
  agentRules: false,
  experimental: { agentUpgrade: false },
  // a page that shows this one in a frame could trick people into clicking things
  headers: async () => [{ source: "/:path*", headers: [{ key: "x-frame-options", value: "DENY" }] }],
} satisfies NextConfig;
