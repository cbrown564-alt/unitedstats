import Link from "next/link";
import type { Metadata } from "@/src/rt/metadata";
import { notFound } from "next/navigation";
import {
  managerById,
  managerMatches,
  managerSeasonRecords,
  managerSeasonSummaries,
  managerCupLastResults,
  managerTenures,
  managerTransferSummary,
  managerTransfers,
  managersIndex,
} from "@/lib/queries";
import { longestStreak, managerResultSequence, managerSplits, notableMatches, streakResults } from "@/lib/trails";
import { MatchArchive } from "@/components/MatchArchive";
import { NotableMatches } from "@/components/NotableMatches";
import { RunCallouts, type Run } from "@/components/RunCallouts";
import { seasonHref } from "@/lib/publishedHref";
import { ManagerProfile, ResultsTable } from "@/components/IdentityPlate";
import { DetailBreadcrumb } from "@/components/DetailBreadcrumb";
import { DetailSectionTabs } from "@/components/mobile/DetailSectionTabs";
import { SectionHead } from "@/components/SectionHead";
import { CoverageNote } from "@/components/CoverageNote";
import { EvidenceLink } from "@/components/EvidenceLink";
import { ManagerCompetitionsPanel } from "@/components/manager/ManagerCompetitionsPanel";
import { ManagerHonoursPanel } from "@/components/ManagerHonoursPanel";
import { ManagerSeasonHighlights } from "@/components/manager/ManagerSeasonHighlights";
import { ManagerSeasonLedger } from "@/components/manager/ManagerSeasonLedger";
import { TransferArchive } from "@/components/TransferArchive";
import { StatTile } from "@/components/PageHeader";
import { InspectableTimeSeriesChart } from "@/components/charts/InspectableTimeSeriesChart";
import { managerTrophyHaul, managerBestSeason, majorHonoursCaption, splitManagerTrophyHaul } from "@/lib/compare";
import { enrichManagerSeasons, peakPpgSeasons, peakWinRateSeasons } from "@/lib/managerSeasonHighlights";
import { fmtFee, fmtNum, pct } from "@/lib/format";
import { getDb } from "@/lib/db";
import { queryString } from "@/lib/url";
import { jsonLdHtml, managerJsonLd } from "@/lib/structuredData";
import { sampleStaticIds } from "@/lib/static-build";
import { managerSeoDescription, managerSeoTitle, recordSeoMetadata } from "@/lib/seo";

// Sampled SSG (see lib/static-build): preview builds prerender a subset, so
// non-sampled ids render on demand; full builds prerender every id, leaving only
// missing ids to fall through to notFound(). Must be a static literal for Next.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const m = managerById(id);
  if (!m) return {};
  return recordSeoMetadata(`/manager/${id}`, managerSeoTitle(m), managerSeoDescription(m));
}

export function generateStaticParams() {
  return sampleStaticIds(managersIndex().map((m) => m.id)).map((id) => ({ id }));
}

export default async function ManagerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = managerById(id);
  if (!m) notFound();
  const tenures = managerTenures(id);

  const total = m.p;
  const allMatches = managerMatches(id);
  const market = managerTransferSummary(id);
  const transfers = managerTransfers(id);
  const haul = managerTrophyHaul(id);
  const { major: majorHaul, majorTotal, minorTotal } = splitManagerTrophyHaul(haul);
  const bySeason = enrichManagerSeasons(managerSeasonRecords(id));
  const seasonSummaries = managerSeasonSummaries(id);
  const cupResults = new Map(managerCupLastResults(id).map((r) => [`${r.season}:${r.competition_id}`, r.last_outcome]));
  const winPeakSeasons = peakWinRateSeasons(bySeason);
  const ppgPeakSeasons = peakPpgSeasons(bySeason);
  const jsonLd = managerJsonLd(m);

  const comps = getDb()
    .prepare(
      `SELECT c.id, c.name, SUM(m.gf) gf, SUM(m.ga) ga, COUNT(*) p, SUM(m.result='W') w, SUM(m.result='D') d, SUM(m.result='L') l
       FROM matches m JOIN competitions c ON c.id = m.competition_id
       WHERE m.manager_id = ? GROUP BY c.id ORDER BY p DESC`,
    )
    .all(id) as { id: string; name: string; gf: number; ga: number; p: number; w: number; d: number; l: number }[];

  const splits = managerSplits(id);
  const venues = [
    { label: "Home", record: splits.home, href: `/matches?manager=${id}&venue=H` },
    { label: "Away", record: splits.away, href: `/matches?manager=${id}&venue=A` },
    { label: "Neutral", record: splits.neutral, href: `/matches?manager=${id}&venue=N` },
  ];
  const sequence = managerResultSequence(id);
  const winning = longestStreak(sequence, "winning");
  const unbeaten = longestStreak(sequence, "unbeaten");
  const runs: Run[] = [
    winning && winning.length >= 3
      ? {
          n: winning.length,
          label: "wins in a row",
          tone: "text-win",
          from: winning.from,
          to: winning.to,
          kind: "winning",
          results: streakResults(sequence, winning, "winning"),
        }
      : null,
    unbeaten && unbeaten.length >= 3 && (!winning || unbeaten.length > winning.length)
      ? {
          n: unbeaten.length,
          label: "unbeaten",
          tone: "text-win",
          from: unbeaten.from,
          to: unbeaten.to,
          kind: "unbeaten",
          results: streakResults(sequence, unbeaten, "unbeaten"),
        }
      : null,
  ].filter((r): r is Run => r != null);

  const notable = notableMatches(sequence, [{ streak: unbeaten, noun: "unbeaten run" }]);

  const bestSeason = managerBestSeason(id, haul);
  const majorHonoursLine = majorHonoursCaption(majorHaul.categories);
  const overallWinPct = total > 0 ? (m.w / total) * 100 : 0;
  const hasTransfers = transfers.length > 0 || Boolean(market && (market.signings > 0 || market.departures > 0));

  const tabs = [
    {
      id: "overview",
      label: "Overview",
      shortLabel: "Overview",
      content: (
        <div className="space-y-6">
          <div className="annual-pair">
            <ResultsTable title="Results by ground" rows={venues} total={m} />
            {majorTotal > 0 && <ManagerHonoursPanel haul={majorHaul} />}
          </div>
          <div className="annual-pair">
            <ResultsTable
              title="League and cups"
              rows={[
                { label: "League", record: splits.league },
                { label: "Domestic cups", record: splits.domesticCup },
                { label: "Europe", record: splits.europeanCup },
                { label: "World", record: splits.world },
              ]}
            />
            {runs.length > 0 && (
              <section className="annual">
                <h2>Longest runs</h2>
                <RunCallouts runs={runs} />
              </section>
            )}
          </div>
        </div>
      ),
    },
    {
      id: "seasons",
      label: "Seasons",
      shortLabel: "Seasons",
      content: (
        <div className="space-y-8">
          {bySeason.length > 0 ? (
            <section id="seasons" className="space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h2 className="display text-xl">Season by season</h2>
                  <span className="stat-num text-xs text-ink-dim">
                    {fmtNum(bySeason.length)} recorded seasons · {fmtNum(total)} matches
                  </span>
                </div>
                <p className="text-xs text-ink-dim">Points per game restated in modern three-points terms.</p>
                <ManagerSeasonHighlights winPeaks={winPeakSeasons} ppgPeaks={ppgPeakSeasons} />
                <ManagerSeasonLedger
                  summaries={seasonSummaries}
                  cupResults={cupResults}
                  managerId={id}
                  managerName={m.name}
                />
              </div>
              {bySeason.length > 1 && (
                <details className="paper-disclosure">
                  <summary>Win rate by season</summary>

                  <InspectableTimeSeriesChart
                    data={bySeason.map((s) => ({
                      x: Number(s.season.slice(0, 4)),
                      y: s.winPct,
                      label: s.season,
                      valueLabel: `${pct(s.w, s.p)} won`,
                      meta: `${fmtNum(s.p)} matches · ${s.ppg.toFixed(2)} ppg`,
                      href: `/seasons/${s.season}`,
                    }))}
                    height={220}
                    stroke="var(--color-win)"
                    fill="color-mix(in srgb, var(--color-win) 12%, transparent)"
                    baseline={overallWinPct}
                    baselineLabel={`Career ${overallWinPct.toFixed(0)}%`}
                    yDomain={[0, 100]}
                    yTickSuffix="%"
                    chartLabel={`${m.name} win rate by season`}
                    xTicks={[
                      Number(bySeason[0]!.season.slice(0, 4)),
                      Number(bySeason[bySeason.length - 1]!.season.slice(0, 4)),
                    ].map((year) => ({ x: year, label: String(year) }))}
                  />
                </details>
              )}
            </section>
          ) : (
            <p className="rounded-lg border border-line bg-panel px-4 py-6 text-center text-sm text-ink-dim">
              No matches recorded by season.
            </p>
          )}
        </div>
      ),
    },
    ...(comps.length > 0
      ? [
          {
            id: "competitions",
            label: "Competitions",
            shortLabel: "Cups",
            content: (
              <section>
                <ManagerCompetitionsPanel competitions={comps} managerId={id} />
                <p className="mt-3 text-xs text-ink-faint">
                  Every row links to the match archive filtered to that competition under {m.name}.
                </p>
              </section>
            ),
          },
        ]
      : []),
    {
      id: "matches",
      label: "Matches",
      shortLabel: "Matches",
      content: (
        <section>
          <SectionHead title="Matches" aside={`${fmtNum(total)} managed`} />
          <NotableMatches matches={notable} sequence={sequence} subject={m.name} />
          <div className="mb-3 flex justify-end">
            <EvidenceLink href={`/matches?manager=${id}`} label="Open in The Form Book →" />
          </div>
          <MatchArchive
            matches={allMatches}
            accentResult
            hrefForSeason={(season) => `/matches${queryString({ manager: id, season })}`}
          />
        </section>
      ),
    },
    ...(hasTransfers
      ? [
          {
            id: "transfers",
            label: "Transfers",
            shortLabel: "Market",
            content: (
              <section className="space-y-6">
                {market && (market.signings > 0 || market.departures > 0) && (
                  <div>
                    <SectionHead title="In the market" aside="known fees, during the tenure" />
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <StatTile
                        label="Net spend"
                        value={market.net >= 0 ? fmtFee(market.net) : `+${fmtFee(-market.net)}`}
                        detail={market.net >= 0 ? undefined : "net gain"}
                        tone={market.net >= 0 ? "red" : "default"}
                      />
                      <StatTile
                        label="Spent"
                        value={fmtFee(market.spend)}
                        detail={`${fmtNum(market.signings)} signings`}
                        tone="red"
                      />
                      <StatTile
                        label="Received"
                        value={fmtFee(market.received)}
                        detail={`${fmtNum(market.departures)} departures`}
                        tone="gold"
                      />
                      <StatTile
                        label="Transfers"
                        value={fmtNum(market.signings + market.departures)}
                        detail="signings and departures"
                      />
                    </div>
                    <p className="mt-2 text-xs text-ink-faint">
                      Fees for arrivals and departures dated within the tenure, known fees only.{" "}
                      <Link href="/transfers" className="text-devil-bright hover:underline">
                        All transfers →
                      </Link>
                    </p>
                  </div>
                )}
                <div>
                  <SectionHead title="Season by season" aside="every window, newest first" />
                  {transfers.length > 0 ? (
                    <TransferArchive transfers={transfers} />
                  ) : (
                    <p className="rounded-lg border border-line bg-panel px-4 py-6 text-center text-sm text-ink-dim">
                      No dated transfers during this tenure.
                    </p>
                  )}
                  {transfers.length > 0 && (
                    <p className="mt-3 text-xs text-ink-faint">
                      Latest window open by default. Net spend counts known fees only — use the toggle for academy,
                      releases and retirements.
                    </p>
                  )}
                </div>
              </section>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="annual-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      <DetailBreadcrumb segments={[{ label: "Managers", href: "/managers" }, { label: m.name }]} />
      <div className="space-y-4">
        <ManagerProfile
          manager={m}
          tenures={tenures}
          matches={allMatches}
          major={majorTotal}
          minor={minorTotal}
          highlight={
            bestSeason && total > 10 ? (
              <p>
                {majorHonoursLine && <>{majorHonoursLine}. </>}
                <Link href={seasonHref(bestSeason.season)}>{bestSeason.season.replace("-", "–")}</Link> ·{" "}
                {bestSeason.reason === "trophies"
                  ? `${bestSeason.trophies} major ${bestSeason.trophies === 1 ? "honour" : "honours"}`
                  : `${bestSeason.leaguePoints} league points at three per win`}
                .
              </p>
            ) : null
          }
        />
        <DetailSectionTabs defaultTab="overview" ariaLabel="Manager sections" idPrefix="manager" tabs={tabs} />
      </div>

      <ManagerDataCoverage
        managerId={id}
        seasonCount={bySeason.length}
        matchCount={total}
        hasHonours={majorTotal > 0}
        hasMinorHonours={minorTotal > 0}
        hasTransfers={hasTransfers}
        hasMarket={Boolean(market && (market.signings > 0 || market.departures > 0))}
      />

      <p className="text-sm">
        <Link href="/managers" className="text-devil-bright hover:underline focus-ring">
          ← All managers
        </Link>
      </p>
    </div>
  );
}

function ManagerDataCoverage({
  managerId,
  seasonCount,
  matchCount,
  hasHonours,
  hasMinorHonours,
  hasTransfers,
  hasMarket,
}: {
  managerId: string;
  seasonCount: number;
  matchCount: number;
  hasHonours: boolean;
  hasMinorHonours: boolean;
  hasTransfers: boolean;
  hasMarket: boolean;
}) {
  return (
    <details className="group rounded-xl border border-line bg-panel">
      <summary className="flex cursor-pointer list-none items-baseline justify-between gap-3 px-4 py-3 sm:px-5">
        <span className="text-sm font-medium text-ink-dim">Data coverage</span>
        <span className="stat-num text-xs text-ink-faint">
          <span className="text-devil-bright group-open:hidden">show</span>
          <span className="hidden text-devil-bright group-open:inline">hide</span>
        </span>
      </summary>
      <div className="space-y-3 border-t border-line px-4 pb-4 pt-3 sm:px-5 sm:pb-5">
        <p className="text-xs text-ink-dim">
          <span className="font-medium text-ink">Club record</span> — competitive results under this manager. Season
          rows and splits below are drawn from match coverage we can evidence.
        </p>

        {seasonCount > 0 && (
          <CoverageNote
            className="!mt-0"
            slice="season ledger under this manager"
            coverage={`${fmtNum(seasonCount)} seasons covering ${fmtNum(matchCount)} total managed. League finish is the club campaign; W/D/L and cup lanes are matches under this manager only.`}
          />
        )}

        <CoverageNote
          className="!mt-0"
          slice="venue and competition splits"
          coverage="every match managed, grouped by ground and by competition. The Competitions tab links each competition to its results."
        />

        {hasHonours && (
          <CoverageNote
            className="!mt-0"
            slice="major honours won in charge"
            coverage="league titles and knockout cups (FA Cup, League Cup, European finals); league titles attribute to the manager of the last league match of the title season; cups to the winning-final manager."
          />
        )}

        {hasMinorHonours && (
          <CoverageNote
            className="!mt-0"
            slice="minor honours"
            coverage="Charity/Community Shields, UEFA Super Cup, and world-club finals — counted separately from the major total at the top of the page."
          />
        )}

        {hasTransfers && (
          <CoverageNote
            className="!mt-0"
            slice="transfers during the tenure"
            coverage={
              hasMarket
                ? "fees for arrivals and departures dated within tenure dates; known fees only — undisclosed fees carry no figure."
                : "transfers dated within tenure dates; fee totals count known amounts only."
            }
            evidenceHref="/transfers"
            evidenceLabel="Full transfer archive →"
          />
        )}

        <CoverageNote
          className="!mt-0"
          slice="match archive and result spine"
          coverage="every competitive match under this manager, all competitions, newest-first in the Matches tab."
          evidenceHref={`/matches?manager=${managerId}`}
          evidenceLabel="Match browser →"
        />
      </div>
    </details>
  );
}
