import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { PenLine } from "@/components/PenLine";
import { currentUser } from "@/lib/session";
import { repo, site } from "@/lib/site";
import { leave } from "./actions";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--archivo" });

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "sign-my-readme", template: "%s | sign-my-readme" },
  description: "Let people sign your GitHub profile. They draw their name, you approve it, and it shows up in your readme.",
  // the title and the picture are filled in from the page and opengraph-image.png
  openGraph: { siteName: "sign-my-readme", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f9d7de" };

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await currentUser();
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        <PenLine />
        <header className="top">
          <Link href="/" className="logo">
            sign-my-readme
          </Link>
          <nav>
            <a href={repo}>GitHub</a>
            {user ? (
              <>
                <Link href="/me">Your wall</Link>
                <form action={leave}>
                  <button className="link">Log out</button>
                </form>
              </>
            ) : (
              <a href="/api/login?next=/me">Log in</a>
            )}
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
