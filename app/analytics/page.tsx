import { HistorySkyline } from "@/components/charts/HistorySkyline";
import { seasonAggregates, championSeasons } from "@/lib/queries";
import type { Metadata } from "@/src/rt/metadata";
import Link from "next/link";
import { familyName } from "@/lib/names";
import {
  eloSeries, getMeta,
  coverageOverview, managersIndex, honourSeasonMarkers,
} from "@/lib/queries";
import { calibration, simulateLeagueSeason } from "@/lib/predict";
import { CoverageNote } from "@/components/CoverageNote";
import { EloHero } from "@/components/EloHero";
import { ReliabilityCurve } from "@/components/charts/ReliabilityCurve";
import { InspectableBarChart } from "@/components/charts/InspectableBarChart";
import { PageHeader, StatTile } from "@/components/PageHeader";
import { ChapterPager, type Chapter } from "@/components/mobile/ChapterPager";
import { fmtNum, pct } from "@/lib/format";

const ANALYTICS_DESCRIPTION =
  "Elo timeline, model reliability, and season replay — analytics built on United's full match record since 1886.";

export const metadata: Metadata = {
  title: "Analytics",
  description: ANALYTICS_DESCRIPTION,
  alternates: { canonical: "/analytics" },
  openGraph: {
    type: "website",
    title: "Analytics · Red Thread",
    description: ANALYTICS_DESCRIPTION,
    url: "/analytics",
  },
  twitter: { card: "summary_large_image", title: "Analytics", description: ANALYTICS_DESCRIPTION },
};

function Act({ n, kicker, title, children }: { n: string; kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="flex items-baseline gap-4 border-b border-line/70 pb-3">
      <span aria-hidden className="display text-4xl leading-none text-devil-bright/25 sm:text-5xl">{n}</span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-devil-bright">{kicker}</p>
        <h2 className="display text-2xl">{title}</h2>
        {children && <p className="mt-1 max-w-2xl text-sm leading-6 text-ink-dim">{children}</p>}
      </div>
    </header>
  );
}

export default function AnalyticsPage() {
  const elo = eloSeries();
  const meta = getMeta();
  const overview = coverageOverview();

  const sim = simulateLeagueSeason();
  const buckets = calibration();

  const currentElo = elo.length ? Math.round(elo[elo.length - 1].elo) : 1500;
  const peak = elo.reduce((a, b) => (b.elo > a.elo ? b : a), elo[0]);
  const trough = elo.reduce((a, b) => (b.elo < a.elo ? b : a), elo[0]);

  const managers = managersIndex().filter((m) => m.first && m.p > 0);
  const lastEloDate = elo.length ? elo[elo.length - 1].date : null;
  const managerEras = managers.map((m, i) => ({
    from: m.first!,
    to: managers[i + 1]?.first ?? lastEloDate ?? m.last!,
    label: m.p >= 250 ? familyName(m.name) : undefined,
  }));

  const eloHero = (
    <EloHero
      points={elo}
      eras={managerEras}
      trophyMarkers={honourSeasonMarkers()}
      current={currentElo}
      peak={peak}
      trough={trough}
      firstYear={meta.first_match?.slice(0, 4)}
    />
  );

  const eloHeroChapter = (
    <EloHero
      points={elo}
      eras={managerEras}
      trophyMarkers={honourSeasonMarkers()}
      current={currentElo}
      peak={peak}
      trough={trough}
      firstYear={meta.first_match?.slice(0, 4)}
      compact
    />
  );

  const reliabilityPanel = (
    <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(20rem,0.85fr)_minmax(24rem,1.15fr)]">
      <div className="min-w-0 overflow-x-auto rounded-lg border border-line bg-panel p-4 shadow-[0_1px_0_rgb(255_255_255_/_0.025)_inset]">
        <ReliabilityCurve buckets={buckets} />
        <CoverageNote
          collapsible
          slice={`all ${fmtNum(buckets.reduce((a, b) => a + b.p, 0))} rated matches since 1886, grouped into deciles by pre-match win expectancy.`}
        />
      </div>

      <aside className="rounded-lg border border-line bg-panel p-5 shadow-[0_1px_0_rgb(255_255_255_/_0.025)_inset]">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-devil-bright">How to read it</p>
        <h4 className="display mt-1 text-lg">The rating is broadly honest</h4>
        <p className="mt-2 text-sm leading-6 text-ink-dim">
          The red points track the diagonal closely: confidence generally matched results. At the highest
          expectations, the curve levels off, so the rating was slightly too confident.
        </p>

        <dl className="mt-5 grid gap-4 border-t border-line/70 pt-4 text-xs sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <div>
            <dt className="flex items-center gap-2 font-medium text-ink-dim">
              <span aria-hidden className="h-2 w-2 rounded-full bg-devil-bright" />
              Points share
            </dt>
            <dd className="mt-1 text-[11px] leading-4 text-ink-faint">
              A win counts in full; a draw counts half. The closest comparison with the forecast.
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-2 font-medium text-ink-dim">
              <span aria-hidden className="h-2 w-2 rounded-full border border-win bg-pitch" />
              Win rate
            </dt>
            <dd className="mt-1 text-[11px] leading-4 text-ink-faint">
              Outright wins only. The gap to points share is the value earned from draws.
            </dd>
          </div>
        </dl>

        <p className="mt-5 border-t border-line pt-4 text-xs leading-5 text-ink-faint">
          Larger red dots contain more matches, so the middle of the curve carries more evidence than its edges.
        </p>
      </aside>
    </div>
  );

  const simPanel = (embedded = false) =>
    sim ? (
    <div className="rounded-lg border border-line bg-panel p-4 shadow-[0_1px_0_rgb(255_255_255_/_0.025)_inset]">
      {!embedded && (
        <div className="mb-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-devil-bright">A season as the ratings saw it</p>
          <h3 className="display text-xl">Replaying {sim.season} from the ratings</h3>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-ink-dim">
            Each match redrawn thousands of times from its pre-match win expectancy — a plain-language
            check that the rating&apos;s expectations match what actually happened over a full campaign.
          </p>
        </div>
      )}
      <InspectableBarChart
        data={sim.distribution.map((d) => ({
          label: String(d.points),
          value: d.share * 100,
          valueLabel: `${(100 * d.share).toFixed(0)}% of replays`,
          meta: `${fmtNum(Math.round(d.share * sim.runs))} of ${fmtNum(sim.runs)} simulations`,
        }))}
        labelEvery={5}
        height={190}
        highlightLabel={String(sim.actualPoints)}
        chartLabel={`${sim.season} replayed points distribution`}
        yTickSuffix="%"
      />
      <CoverageNote
        collapsible
        slice={`each of the ${sim.matches} ${sim.competitionName} matches redrawn ${fmtNum(sim.runs)} times from its pre-match win expectancy, 3 points for a win. This describes points totals, not table positions.`}
      >
        The ratings expected about {sim.meanPoints.toFixed(0)} points (90% of replays
        landed between {sim.p5} and {sim.p95}); the real side took{" "}
        <span className="stat-num text-gold">{sim.actualPoints}</span>, a total only{" "}
        {pct(Math.round(sim.shareAbove * sim.runs), sim.runs)} of replays beat. Open the{" "}
        <Link href={`/seasons/${sim.season}`} className="text-devil-bright hover:underline">season</Link>{" "}
        to see which results did it.
      </CoverageNote>
    </div>
  ) : null;

  const mobileChapters: Chapter[] = [
    {
      id: "signal",
      kicker: "01 · The signal",
      title: "United's strength, measured",
      dek: "A single rating, updated match by match for over a century.",
      content: eloHeroChapter,
    },
    {
      id: "reliability",
      kicker: "02 · Does it hold up",
      title: "Does the expectancy come true?",
      dek: "Expected vs actual across every rated match.",
      content: reliabilityPanel,
    },
    ...(sim
      ? [{
          id: "replay",
          kicker: "02 · Does it hold up",
          title: `Replaying ${sim.season} from the ratings`,
          dek: "One season redrawn from pre-match win expectancy.",
          content: simPanel(true),
        } satisfies Chapter]
      : []),
  ];

  return (
    <div className="space-y-14">
      <PageHeader
        eyebrow="The long arc"
        title="Analytics"
        deferOnMobile
        aside={
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:min-w-80">
            <StatTile label="Matches" value={fmtNum(Number(meta.matches))} tone="red" />
            <StatTile label="United scores accounted for" value={fmtNum(overview.completeScorers)} />
          </div>
        }
      >
        How strong United were, match by match — Elo, calibration, and season replay.
      </PageHeader>

      <details className="paper-disclosure"><summary>Results by season since 1886</summary>
        <HistorySkyline seasons={seasonAggregates().filter(s=>s.p>0)} champions={new Set(championSeasons())}/>
      </details>
      <ChapterPager chapters={mobileChapters} label="Analytics chapters" />

      <div className="hidden space-y-14 sm:block">
        <div className="space-y-6">
          <Act n="01" kicker="The signal" title="United's strength, measured">
            One rating, updated after every match since the record begins.
          </Act>
          {eloHero}
        </div>

        <div className="space-y-8">
          <Act n="02" kicker="Does it hold up" title="Testing the rating against history">
            Expected results against what actually happened — season by season.
          </Act>

          <section>
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-devil-bright">The proof</p>
              <h3 className="display text-xl">Does the expectancy come true?</h3>
            </div>
            {reliabilityPanel}
          </section>

          {simPanel()}
        </div>
      </div>
    </div>
  );
}
