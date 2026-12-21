"use client";

import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { CommandPaletteLoader } from "@/components/CommandPaletteLoader";
import { SlashSearchShortcut } from "@/components/SlashSearchShortcut";
import { isNavActive, PRIMARY_NAV } from "@/lib/navSections";
import { requestSidebarSearchActivation } from "@/lib/search/slashShortcut";

const WebVitals = dynamic(() =>
  import("./WebVitals").then((mod) => mod.WebVitals),
);
const reportVitals =
  Boolean(process.env.NEXT_PUBLIC_WEB_VITALS_ENDPOINT) ||
  process.env.NEXT_PUBLIC_DEBUG_WEB_VITALS === "1";
const directory = [
  ["/managers", "Managers"],
  ["/transfers", "Transfers"],
  ["/analytics", "Records & analysis"],
  ["/on-this-day", "On this day"],
  ["/your-united", "Your United"],
  ["/explore", "Questions & comparisons"],
  ["/data", "Data & downloads"],
  ["/api/v1.json", "API"],
  ["/corrections", "Corrections"],
  ["/feedback", "Feedback"],
];

// Keep the type trial bounded while the rest of the archive uses Georgia.
const typePages = new Set(["/", "/match/1968-05-29-benfica-n", "/player/george-best"]);

function Wordmark({ illustrated }: { illustrated: boolean }) {
  return (
    <a className="wordmark" href="/">
      {illustrated ? (
        <img src="/brand/red-thread.svg" alt="Red Thread" width={10445} height={1840} />
      ) : "Red Thread"}
    </a>
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const redThreadType = typePages.has(path);
  return (
    <>
      <SlashSearchShortcut />
      <div className="site-shell-main" data-type={redThreadType ? "red-thread" : undefined}>
        <CommandPaletteLoader />
        {reportVitals && <WebVitals />}
        <header className="paper-header">
          <a className="sr-only focus:not-sr-only" href="#content">
            Skip to content
          </a>
          <div className="masthead">
            <span className="paper-label">
              Independent
              <br />
              Manchester United history
            </span>
            <Wordmark illustrated={redThreadType} />
            <a
              className="paper-search"
              href="/search"
              onClick={(event) => {
                if (
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                event.preventDefault();
                requestSidebarSearchActivation();
              }}
            >
              <svg
                aria-hidden
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="10" cy="10" r="7" />
                <path d="m15 15 7 7" />
              </svg>
              Search
            </a>
          </div>
          <nav className="paper-nav" aria-label="Sections">
            {PRIMARY_NAV.map(({ href, label }) => {
              const active = isNavActive(path, href);
              return (
                <a
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                >
                  {label}
                </a>
              );
            })}
            <span className="paper-label">The archive · Since 1886</span>
          </nav>
        </header>
        <main id="content" className="site-main">
          {children}
        </main>
        <footer className="site-footer">
          <Wordmark illustrated={redThreadType} />
          <nav aria-label="Archive and information">
            {directory.map(([href, label]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
          <p>
            Independent of Manchester United FC. Results from engsoccerdata,
            openfootball and Wikipedia. <a href="/data">Sources and coverage</a>
          </p>
        </footer>
      </div>
    </>
  );
}
