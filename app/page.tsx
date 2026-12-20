import type { Metadata } from "@/src/rt/metadata";
import { IntentLink as Link } from "@/components/IntentLink";
import {
  allTimeRecord, getMeta, recentMatches, recordByCompetitionType,
  seasonAggregates, championSeasons,
} from "@/lib/queries";
import { fmtNum, pct, COMPETITION_TYPE_LABELS } from "@/lib/format";
import { featuredLaunchQuestion } from "@/lib/questions";
import { MatchList } from "@/components/MatchList";
import { WdlBar } from "@/components/WdlBar";
import { SearchCommand } from "@/components/SearchCommand";
import { SectionHead } from "@/components/SectionHead";
import { HistorySkyline } from "@/components/charts/HistorySkyline";
import { TonightHero } from "@/components/TonightHero";
import { HomeThreadFilm } from "@/components/HomeThreadFilm";
import { greatNights, homepageNightCatalog } from "@/lib/greatNights";

// The front door is the gate (CONTEXT.md §6): its whole job is to fire the spark.
// The export prerenders today's night; the hero re-selects on the client after
// hydration so the spark stays current without ISR.

const HOME_DESCRIPTION =
  "Evidence-backed Manchester United history: competitive results, lineups and recorded goals — from Newton Heath to today.";

export const metadata: Metadata = {
  title: { absolute: "Red Thread — every Manchester United match since 1886" },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: "Red Thread — every Manchester United match since 1886",
    description: HOME_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Red Thread — every Manchester United match since 1886",
    description: HOME_DESCRIPTION,
  },
};

export default function Home() {
  const meta = getMeta();
  const rec = allTimeRecord();
  const byType = recordByCompetitionType();
  const recent = recentMatches(8);
  const { nights, seed } = greatNights();
  const nightCatalog = homepageNightCatalog();
  const featured = featuredLaunchQuestion();
  const firstYear = meta.first_match?.slice(0, 4) ?? "1886";
  const years = new Date().getFullYear() - Number(firstYear);
  const lastDate = meta.last_match ?? "";

  // The hero object: the whole record as one breathing skyline — every season a
  // bar of matches played, stacked W/D/L, championship years gold-capped.
  const skyline = seasonAggregates().filter((s) => s.p > 0);
  const champs = new Set(championSeasons());

  // All-time record by competition as stacked W/D/L bars; matches played rides a
  // √-scaled volume lane under each (so League dwarfs the cups without distorting the
  // bar). Only the four major competitions earn a place on the homepage; the shields,
  // super cups, world finals and old test matches are dropped.
  const RECORD_TYPES = new Set(["league", "domestic-cup", "league-cup", "european"]);
  const recordRows = byType.filter((t) => RECORD_TYPES.has(t.type));
  const recordPMax = Math.max(1, ...recordRows.map((t) => t.p));

  return (
    <div className="space-y-10 sm:space-y-14 lg:space-y-16">
      <div>
        <header className="relative z-30 mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
          <h1 className="text-sm font-semibold uppercase tracking-[0.12em] text-ink">
            Manchester United <span className="text-gold">since {firstYear}</span>
          </h1>
          <div className="min-w-0 grow basis-72">
            <SearchCommand fullWidth autoFocusKey={false} />
          </div>
        </header>

        <section id="the-spark" aria-label="Tonight's match">
          <TonightHero
            nights={nights}
            seed={seed}
            catalog={nightCatalog}
            servedDay={new Date().toISOString().slice(0, 10)}
          />
        </section>

        <nav aria-label="Explore United history" className="my-5 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          {[
            ["/matches", "Find a match"],
            ["/stories", "Read a story"],
            ["/explore#questions", "Test a claim"],
            ["/compare", "Compare careers"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="focus-ring flex min-h-12 items-center justify-between gap-2 rounded-lg border border-line px-3 py-2 text-ink hover:bg-panel">
              {label}<span aria-hidden className="text-devil-bright">→</span>
            </Link>
          ))}
        </nav>

        <section id="the-record" className="relative z-10 scroll-mt-24 overflow-hidden rounded-xl border border-line bg-panel shadow-[0_22px_44px_rgb(0_0_0_/0.22)]">
          <div className="hero-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
          <div
            className="pointer-events-none absolute -right-24 -top-28 h-72 w-2/3 rounded-full opacity-[0.12] blur-3xl"
            style={{ backgroundColor: "var(--color-devil)" }}
            aria-hidden
          />
          <div className="relative p-4 sm:p-5 lg:p-7">
            <h2 className="display text-xl sm:text-2xl">Manchester United, match by match</h2><p className="mt-2 text-sm text-ink-dim">
              {fmtNum(rec.p)} matches across {years} years of league, cup, and European football.
            </p>
            <div className="mt-8">
              <HistorySkyline seasons={skyline} champions={champs} />
            </div>
          </div>
        </section>
      </div>

      <Link href="/your-united" className="focus-ring group block rounded-xl border border-line bg-panel px-5 py-7 hover:border-devil sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold">Your United</p>
        <h2 className="display mt-2 text-2xl sm:text-4xl">Which season made you a Red?</h2>
        <p className="mt-3 max-w-xl text-ink-dim">Find your first fixture, the players who scored most often and the games you share with another generation.</p>
        <span className="mt-5 block text-devil-bright group-hover:underline">See your years →</span>
      </Link>

      <section id="red-thread-film" className="rounded-xl border border-line bg-panel p-5 sm:p-7" aria-labelledby="home-film-title">
        <h2 id="home-film-title" className="display text-2xl">Best. Ronaldo. Two No. 7s.</h2>
        <p className="my-3 text-sm text-ink-dim">Their highest-scoring United seasons came forty years apart. A twenty-second introduction.</p>
        <HomeThreadFilm />
        <Link href="/stories/two-no-7s" data-analytics-event="related_content_click" className="mt-4 inline-flex min-h-11 items-center text-devil-bright">Read the story and inspect the seasons →</Link>
      </section>

      {/* ── Movement: start a trail. One featured myth, day-rotated through the
          launch set — a single deepening door into the record. ── */}
      <section>
        <SectionHead
          title="Start with a question"
          aside={<Link href="/explore" className="text-devil-bright hover:underline">Discover all →</Link>}
        />
        <Link
          href={`/questions/${featured.slug}`}
          className="group flex flex-col rounded-xl border border-line bg-panel p-5 transition-colors hover:border-devil/60 hover:bg-panel-2/60 focus-ring sm:p-6"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-devil-bright/80">
            {featured.label}
          </span>
          <span className="display mt-1 text-balance text-xl leading-tight text-ink group-hover:text-devil-bright sm:text-2xl">
            {featured.question}
          </span>
          <span className="mt-2 max-w-2xl text-pretty text-sm text-ink-dim">{featured.summary}</span>
          <span className="mt-4 text-xs text-devil-bright">Open the answer →</span>
        </Link>
        <p className="mt-2 text-xs text-ink-faint">
          Myths fans repeat, each tested against the record — open one for the finding and the matches behind it.
        </p>
      </section>

      <section className="grid lg:grid-cols-[1fr_20rem] gap-10">
        <div>
          <SectionHead
            title="Latest results"
            aside={<Link href="/matches" className="text-devil-bright hover:underline">All matches →</Link>}
          />
          <MatchList matches={recent} accentResult />
        </div>
        <div className="space-y-6">
          <h2 className="display text-xl">All-time record</h2>
          <div className="space-y-4">
            {recordRows.map((t) => (
              <div key={t.type}>
                <div className="flex justify-between text-sm mb-1.5">
                  <Link href={`/matches?type=${t.type}`} className="text-ink-dim hover:text-ink">
                    {COMPETITION_TYPE_LABELS[t.type] ?? t.type}
                  </Link>
                  <span className="stat-num text-xs text-ink-faint">
                    <span className="text-ink">{pct(t.w, t.p)}</span> W
                  </span>
                </div>
                <WdlBar
                  w={t.w}
                  d={t.d}
                  l={t.l}
                  size="md"
                  showLabels
                  volume={{ fraction: Math.sqrt(t.p / recordPMax), games: t.p }}
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-ink-faint">
            The win, draw, and loss share of official matches; the underline scales with volume,
            so the League matches are in proportion. Through{" "}
            <span className="stat-num">{lastDate}</span>, checked weekly — each
            row links to its matches, and the{" "}
            <Link href="/data" className="text-devil-bright hover:underline">coverage ledger</Link> shows what is
            sourced and what is still growing.
          </p>
        </div>
      </section>
    </div>
  );
}
