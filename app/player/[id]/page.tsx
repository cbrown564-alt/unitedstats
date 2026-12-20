import { sampleStaticIds } from "@/lib/static-build";
import { RecordNext } from "@/components/record/RecordNext";
import Link from "next/link";
import { assistSeason } from "@/lib/assistCoverage";
import { matchHref, seasonHref } from "@/lib/publishedHref";
import type { Metadata } from "@/src/rt/metadata";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  playerAssistPartnerships, playerById, playerClubRanks,
  playerCuratedGoalTypes, playerCuratedTotals,
  playerAppearanceEndpoints,
  playerDefensiveBySeason, playerDefensiveTotals,
  playerGoalMatches, playerGoalsByOpponent, playerMedalSeasons,
  playerShirtNumbersByDecade, playerSplitsBySeason, playerTransfers, allSeasons,
  type CuratedTotals,
} from "@/lib/queries";
import { playerBestScoringRun } from "@/lib/trails";
import { ChartPanel } from "@/components/ChartPanel";
import { CoverageNote } from "@/components/CoverageNote";
import { PlayerSeasonTable, type SeasonSplit } from "@/components/PlayerSeasonTable";
import { PlayerSeasonHighlights } from "@/components/player/PlayerSeasonHighlights";
import { PlayerScoringArchive } from "@/components/player/PlayerScoringArchive";
import { GoalBodyMap } from "@/components/charts/GoalBodyMap";
import { SeasonContributionChart } from "@/components/charts/SeasonContributionChart";
import { PlayerPlate } from "@/components/PlayerPlate";
import { CareerCord } from "@/components/CareerCord";
import { DetailBreadcrumb } from "@/components/DetailBreadcrumb";
import { DetailSectionTabs } from "@/components/mobile/DetailSectionTabs";
import { AssistPartnerships } from "@/components/AssistPartnerships";
import { MatchList } from "@/components/MatchList";
import { HaulCards } from "@/components/HaulCards";
import { OwnGoalProfile } from "@/components/OwnGoalProfile";
import { SectionHead } from "@/components/SectionHead";
import { EntityRediscoveryRail } from "@/components/EntityRediscoveryRail";
import { RediscoveryRail } from "@/components/RediscoveryRail";
import { PlayerTransferRecord } from "@/components/player/PlayerTransferRecord";
import { fmtDate, fmtNum, fmtSeasonShort, playerCareerSpan } from "@/lib/format";
import { entityRef } from "@/lib/citations";
import { jsonLdHtml, playerJsonLd } from "@/lib/structuredData";
import { correctionPrefillHref } from "@/lib/corrections";
import { playerSeasonChartFootnotes, playerHasFullGoalScorerCoverage, seasonsWithLimitedGoalScorerCoverage } from "@/lib/playerSeasonChartNotes";
import {
  playerUsesDefensiveProfile,
  DEFENSIVE_CLEAN_SHEET_NOTE,
  DEFENSIVE_CONCEDED_NOTE,
} from "@/lib/playerProfile";
import { sitemapPlayerIds } from "@/lib/discovery";
import {
  fewestConcededSeason,
  mergeSeasonDefense,
  peakAssistSeasons,
  peakCleanSheetSeasons,
  peakGaSeason,
  peakGoalSeasons,
  cleanSheetPct,
} from "@/lib/playerSeasonHighlights";
import { rediscoveryForEntity } from "@/lib/rediscovery";
import { playerSeoDescription, playerSeoTitle, recordSeoMetadata } from "@/lib/seo";

// Sampled SSG (see lib/static-build): preview builds prerender a subset, so
// non-sampled ids render on demand; full builds prerender every id, leaving only
// missing ids to fall through to notFound(). Must be a static literal for Next.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = playerById(id);
  if (!p) return {};
  const defensiveProfile = playerUsesDefensiveProfile(p.position_bucket);
  return recordSeoMetadata(
    `/player/${id}`,
    playerSeoTitle(p),
    playerSeoDescription(p, defensiveProfile
      ? { defensive: true, cleanSheets: playerDefensiveTotals(id).cleanSheets }
      : undefined),
  );
}

const SCORING_ARCHIVE_INLINE_MAX = 25;

export async function generateStaticParams() {
  return sampleStaticIds(sitemapPlayerIds()).map((id) => ({ id }));
}

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // "Own Goal" is a synthetic scorer, not a person: its page shows the opposition
  // players behind the tally rather than a career.
  if (id === "own-goal") return <OwnGoalProfile />;

  const p = playerById(id);
  if (!p) notFound();
  const forgotten = rediscoveryForEntity("player", id);
  const defensiveProfile = playerUsesDefensiveProfile(p.position_bucket);
  const playerCorrectionHref = correctionPrefillHref({
    targetKind: "player",
    targetId: id,
    targetLabel: p.name,
    fieldPath: `players[id=${id}].name`,
    currentValue: p.name,
    pagePath: `/player/${id}`,
    citableId: entityRef("player", id).id,
  });

  const bySeason = playerSplitsBySeason(id);
  const defensiveTotals = defensiveProfile ? playerDefensiveTotals(id) : null;
  const seasonsWithDefense = defensiveProfile
    ? mergeSeasonDefense(bySeason, playerDefensiveBySeason(id))
    : null;
  const matches = playerGoalMatches(id);
  const shirts = playerShirtNumbersByDecade(id);
  const partnerships = playerAssistPartnerships(id);
  const opponentGoals = playerGoalsByOpponent(id, 1);
  const ranks = playerClubRanks(id);
  const bestRun = p.goals >= 5 ? playerBestScoringRun(id) : null;
  const transfers = playerTransfers(id);

  // Curated Tableau lane: season-level goals/assists and goal-type breakdown,
  // 1987-88..2014-15. Not match-attributed, so it stays in its own labelled section.
  const curatedTotals = playerCuratedTotals(id);
  const curatedGoalTypes = curatedTotals ? playerCuratedGoalTypes(id) : [];

  const coveredSeasons = bySeason.filter((s) => s.apps > 0);

  // Multi-goal hauls are computed from recorded scorer data, not headline totals.
  const multiGoalGames = matches.filter((m) => m.goals >= 2).length;
  const hatTricks = matches.filter((m) => m.goals >= 3).length;
  const peakSeason = bySeason.reduce<SeasonSplit | null>(
    (best, s) => (s.goals > 0 && (!best || s.goals > best.goals) ? s : best),
    null,
  );
  const topOpponent = opponentGoals[0];
  const goalsPerApp = p.apps > 0 ? p.goals / p.apps : null;

  const { debut, latest } = playerAppearanceEndpoints(id);

  const careerYears = playerCareerSpan(p);
  const jsonLd = playerJsonLd(p);
  const seasonChartFootnotes = playerSeasonChartFootnotes(bySeason.map((s) => s.season));
  const goalPeakSeasons = peakGoalSeasons(bySeason);
  const assistPeakSeasons = peakAssistSeasons(bySeason.filter(assistSeason));
  const gaPeakSeason = peakGaSeason(bySeason.filter(assistSeason));
  const cleanSheetPeakSeasons = seasonsWithDefense ? peakCleanSheetSeasons(seasonsWithDefense) : [];
  const fewestConceded = seasonsWithDefense ? fewestConcededSeason(seasonsWithDefense) : null;
  const peakDefensiveSeason = cleanSheetPeakSeasons[0]
    ? { season: cleanSheetPeakSeasons[0].season, cleanSheets: cleanSheetPeakSeasons[0].cleanSheets }
    : null;
  const concededPerGame = defensiveTotals && defensiveTotals.starts > 0
    ? defensiveTotals.goalsConceded / defensiveTotals.starts
    : null;
  const defensiveCleanSheetPct = defensiveTotals
    ? cleanSheetPct(defensiveTotals.cleanSheets, defensiveTotals.starts)
    : null;
  const medalSeasons = playerMedalSeasons(id);

  // Scoring matches (newest first). For a prolific scorer the flat list is huge,
  // so we lead with the hauls and tuck the complete record, season-grouped, behind
  // a disclosure. The hauls lead with the biggest, then most recent.
  const braces = multiGoalGames - hatTricks;
  const hauls = matches
    .filter((m) => m.goals >= 2)
    .sort((a, b) => b.goals - a.goals || b.date.localeCompare(a.date));
  // The haul cards are a highlight reel, not the full multi-goal list — biggest
  // nights first, capped, with the complete record carried by the archive below.
  const topHauls = hauls.slice(0, 5);
  const longScoredList = matches.length > SCORING_ARCHIVE_INLINE_MAX;
  const scoredBySeason: [string, typeof matches][] = [];
  const seasonIndex = new Map<string, number>();
  for (const m of matches) {
    let i = seasonIndex.get(m.season);
    if (i === undefined) {
      i = scoredBySeason.length;
      seasonIndex.set(m.season, i);
      scoredBySeason.push([m.season, []]);
    }
    scoredBySeason[i][1].push(m);
  }
  const fullGoalScorerCoverage = playerHasFullGoalScorerCoverage(scoredBySeason.map(([s]) => s));
  // Goal-count badge with the recorded minutes, reused across the scored lists.
  const goalExtra = (m: { goals: number; minutes?: string | null }) => {
    const mins = (m.minutes ?? "")
      .split(",")
      .map((s) => Number(s))
      .filter((n) => Number.isFinite(n) && n > 0)
      .sort((a, b) => a - b);
    return (
      <span
        className={`stat-num whitespace-nowrap rounded px-2 py-0.5 text-xs font-semibold ${
          m.goals >= 3 ? "bg-gold/15 text-gold" : m.goals >= 2 ? "bg-devil/15 text-devil-bright" : "text-ink-faint"
        }`}
        title={mins.length ? `Goals at ${mins.map((x) => `${x}'`).join(", ")}` : undefined}
      >
        {m.goals >= 3 ? `${m.goals} goals` : m.goals === 2 ? "brace" : "1 goal"}
        {mins.length > 0 && <span className="ml-1 font-normal text-ink-faint">{mins.map((x) => `${x}'`).join(" ")}</span>}
      </span>
    );
  };

  // The season-by-season table is rendered by the PlayerSeasonTable client island
  // below, which owns its sort so this page can be statically prerendered.

  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      <DetailBreadcrumb
        segments={[
          { label: "Players", href: "/players" },
          { label: p.name },
        ]}
      />
      <div className="space-y-4">
        <PlayerPlate
          name={p.name}
          share={{ path: `/player/${id}`, title: `${p.name} — Manchester United record` }}
          portrait={{
            src: p.player_thumb_url ?? p.player_image_url,
            pageUrl: p.player_image_page_url,
            license: p.player_image_license,
          }}
          primaryShirt={p.primary_shirt}
          position={p.position_label ? p.position_label.charAt(0).toUpperCase() + p.position_label.slice(1) : null}
          careerYears={careerYears}
          rank={defensiveProfile ? null : ranks}
          statProfile={defensiveProfile ? "defensive" : "attacking"}
          stats={{
            goals: p.goals,
            apps: p.apps,
            starts: p.starts,
            subs: p.subs,
            goalsPerApp,
            multiGoalGames,
            hatTricks,
            assists: p.assists,
            cleanSheets: defensiveTotals?.cleanSheets,
            goalsConceded: defensiveTotals?.goalsConceded,
            concededPerGame,
            cleanSheetPct: defensiveCleanSheetPct,
          }}
          span={{
            debut,
            latest,
            peakSeason,
            peakDefensiveSeason,
            rail: (
              <CareerCord
                seasons={
                  defensiveProfile && seasonsWithDefense
                    ? seasonsWithDefense.map((s) => ({ season: s.season, apps: s.apps, marks: s.cleanSheets }))
                    : bySeason.map((s) => ({ season: s.season, apps: s.apps, marks: s.goals }))
                }
                medals={medalSeasons}
                clubSeasons={new Set(allSeasons())}
                limitedMarks={defensiveProfile ? new Set<string>() : new Set(seasonsWithLimitedGoalScorerCoverage())}
                markLabel={defensiveProfile ? "clean sheets" : "goals"}
              />
            ),
          }}
          shirts={shirts}
          caveatBrief="Verified competitive record"
          correctionHref={playerCorrectionHref}
        />

        <DetailSectionTabs
        defaultTab="career"
        ariaLabel="Player sections"
        idPrefix="player"
        tabs={[
          {
            id: "career",
            label: "Career History",
            shortLabel: "Career",
            content: bySeason.length > 0 ? (
              <section id="seasons" className="space-y-6">
                {(debut || latest) && (
                  <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-b border-line pb-4 text-sm sm:hidden">
                    {debut ? (
                      <Link href={matchHref(debut.id)} prefetch={false} className="inline-flex min-h-11 min-w-0 flex-col justify-center hover:text-devil-bright focus-ring">
                        <span className="block text-[10px] uppercase tracking-[0.13em] text-ink-faint">First appearance</span>
                        <span className="stat-num text-xs text-ink">{debut.season}</span>
                        <span className="block truncate text-xs text-ink-dim">v {debut.opponent_name}</span>
                      </Link>
                    ) : <span />}
                    <span aria-hidden className="text-ink-faint">→</span>
                    {latest ? (
                      <Link href={matchHref(latest.id)} prefetch={false} className="inline-flex min-h-11 min-w-0 flex-col justify-center text-right hover:text-devil-bright focus-ring">
                        <span className="block text-[10px] uppercase tracking-[0.13em] text-ink-faint">Latest appearance</span>
                        <span className="stat-num text-xs text-ink">{latest.season}</span>
                        <span className="block truncate text-xs text-ink-dim">v {latest.opponent_name}</span>
                      </Link>
                    ) : <span />}
                  </div>
                )}
                {forgotten && (
                  <div className="rounded-lg border border-line bg-panel px-4 py-3 sm:px-5">
                    <Suspense fallback={<RediscoveryRail prompt={forgotten} />}>
                      <EntityRediscoveryRail kind="player" id={id} prompt={forgotten} />
                    </Suspense>
                  </div>
                )}

                {bySeason.length > 1 && (
                  <div className="rounded-xl border border-line bg-panel p-4 sm:p-5">
                    <h2 className="display mb-3 text-xl">
                      {defensiveProfile ? "Clean sheets and goals conceded by season" : "Goals and assists by season"}
                    </h2>
                    <div className="mb-2 flex items-center gap-4 text-[11px] text-ink-faint">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-devil" />
                        {defensiveProfile ? "Clean sheets" : "Goals"}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-gold" />
                        {defensiveProfile ? "Goals conceded" : "Assists"}
                      </span>
                    </div>
                    <SeasonContributionChart
                      variant={defensiveProfile ? "defensive" : "attacking"}
                      data={
                        defensiveProfile && seasonsWithDefense
                          ? seasonsWithDefense.map((s) => ({
                              label: fmtSeasonShort(s.season),
                              cleanSheets: s.cleanSheets,
                              goalsConceded: s.goalsConceded,
                              valueLabel: `${fmtNum(s.cleanSheets)} clean sheets · ${fmtNum(s.goalsConceded)} conceded`,
                              meta: s.season,
                              href: seasonHref(s.season),
                            }))
                          : bySeason.map((s) => ({
                              label: fmtSeasonShort(s.season),
                              goals: s.goals,
                              assists: assistSeason(s) ? s.assists : undefined,
                              valueLabel: `${fmtNum(s.goals)} goals · ${assistSeason(s) ? fmtNum(s.assists) + " assists" : "assists unavailable"}`,
                              meta: s.season,
                              href: seasonHref(s.season),
                            }))
                      }
                      labelEvery={Math.max(1, Math.floor(bySeason.length / 12))}
                      chartLabel={
                        defensiveProfile
                          ? `${p.name} clean sheets and goals conceded by season`
                          : `${p.name} goals and assists by season`
                      }
                    />
                    {(seasonChartFootnotes.length > 0 || defensiveProfile) && (
                      <div className="mt-1 space-y-0.5">
                        {seasonChartFootnotes.map((note) => (
                          <p key={note} className="text-xs text-ink-dim">{note}</p>
                        ))}
                        {defensiveProfile && (
                          <>
                            <p className="text-xs text-ink-dim">{DEFENSIVE_CLEAN_SHEET_NOTE}</p>
                            <p className="text-xs text-ink-dim">{DEFENSIVE_CONCEDED_NOTE}</p>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <h2 className="display text-xl">Season by season</h2>
                    <span className="stat-num text-xs text-ink-dim">
                      {defensiveProfile && defensiveTotals
                        ? `${fmtNum(defensiveTotals.cleanSheets)} clean sheets in ${fmtNum(defensiveTotals.starts)} starts · ${fmtNum(coveredSeasons.length)} of ${fmtNum(bySeason.length)} seasons covered`
                        : `${fmtNum(p.recorded_goals)} recorded goals · ${fmtNum(coveredSeasons.length)} of ${fmtNum(bySeason.length)} seasons covered`}
                    </span>
                  </div>
                  {defensiveProfile && seasonsWithDefense ? (
                    <PlayerSeasonHighlights
                      cleanSheetPeaks={cleanSheetPeakSeasons}
                      fewestConceded={fewestConceded}
                    />
                  ) : (
                    <PlayerSeasonHighlights goalPeaks={goalPeakSeasons} gaPeak={gaPeakSeason} />
                  )}
                  {defensiveProfile && seasonsWithDefense ? (
                    <PlayerSeasonTable
                      seasonHrefs={Object.fromEntries(bySeason.map((s) => [s.season, seasonHref(s.season)]))}
                      statProfile="defensive"
                      seasons={seasonsWithDefense}
                      playerName={p.name}
                      cleanSheetPeakSeasons={cleanSheetPeakSeasons.map((s) => s.season)}
                      fewestConcededSeasons={fewestConceded ? [fewestConceded.season] : []}
                      medalSeasons={medalSeasons}
                    />
                  ) : (
                    <PlayerSeasonTable
                      seasonHrefs={Object.fromEntries(bySeason.map((s) => [s.season, seasonHref(s.season)]))}
                      seasons={bySeason}
                      playerName={p.name}
                      goalPeakSeasons={goalPeakSeasons.map((s) => s.season)}
                      assistPeakSeasons={assistPeakSeasons.map((s) => s.season)}
                      medalSeasons={medalSeasons}
                    />
                  )}
                </div>
              </section>
            ) : (
              <p className="rounded-lg border border-line bg-panel px-4 py-6 text-center text-sm text-ink-dim">
                No season-by-season coverage yet.
              </p>
            ),
          },
          {
            id: "goals",
            label: "Goals & Assists",
            shortLabel: "Goals",
            content: (
              <div className="space-y-10">
                {curatedTotals && curatedGoalTypes.length > 1 && (
                  <ChartPanel title="How the goals were scored">
                    <GoalBodyMap types={curatedGoalTypes} totalGoals={curatedTotals.goals} />
                    <p className="mt-3 text-xs text-ink-dim">
                      Hand-curated goal types · {curatedTotals.from_season?.slice(0, 4)}–{curatedTotals.to_season?.slice(0, 4)}
                      {curatedTotals.source_url && (
                        <>
                          {" · "}
                          <a href={curatedTotals.source_url} className="text-devil-bright hover:underline focus-ring">
                            Tableau source
                          </a>
                        </>
                      )}
                    </p>
                  </ChartPanel>
                )}

                {partnerships.length > 0 && (
                  <AssistPartnerships playerId={id} rows={partnerships} hideCoverageNote />
                )}

                <section id="scored" className="space-y-4">
                  <div className="flex items-baseline justify-between">
                    <h2 className="display text-xl">Matches where he scored</h2>
                    {matches.length > 0 && (
                      <span className="stat-num text-xs text-ink-faint">{fmtNum(matches.length)} matches</span>
                    )}
                  </div>

                  {matches.length === 0 ? (
                    <p className="rounded-lg border border-line bg-panel px-4 py-6 text-center text-sm text-ink-dim">
                      No matches with recorded goalscorer data yet.
                    </p>
                  ) : (
                    <>
                      {(topOpponent || bestRun) && (
                        <p className="text-sm text-ink-dim">
                          {topOpponent && (
                            <>
                              Most goals{" "}
                              <Link href={`/opponent/${topOpponent.opponent_id}`} className="text-devil-bright hover:underline focus-ring">
                                v {topOpponent.opponent_name}
                              </Link>
                              {" — "}
                              <span className="stat-num text-ink">{fmtNum(topOpponent.goals)}</span>
                            </>
                          )}
                          {topOpponent && bestRun && " · "}
                          {bestRun && (
                            <>
                              Longest scoring run:{" "}
                              <span className="stat-num text-ink">{fmtNum(bestRun.length)}</span> in a row
                              <span className="text-ink-faint">
                                {" "}({fmtDate(bestRun.from)}–{fmtDate(bestRun.to)})
                              </span>
                            </>
                          )}
                        </p>
                      )}

                      {!longScoredList ? (
                        <MatchList matches={matches} showSeason renderExtra={goalExtra} />
                      ) : (
                        <>
                          <p className="text-sm text-ink-dim">
                            He scored in {fmtNum(matches.length)} matches
                            {!fullGoalScorerCoverage && " with recorded goal data"}
                            {multiGoalGames > 0 && (
                              <>
                                , including{" "}
                                {braces > 0 && (
                                  <span className="text-devil-bright">{fmtNum(braces)} brace{braces === 1 ? "" : "s"}</span>
                                )}
                                {braces > 0 && hatTricks > 0 && " and "}
                                {hatTricks > 0 && (
                                  <span className="text-gold">{fmtNum(hatTricks)} hat-trick{hatTricks === 1 ? "" : "s"}</span>
                                )}
                              </>
                            )}
                            .
                          </p>

                          {topHauls.length > 0 && (
                            <div>
                              <h3 className="mb-2 text-sm font-medium text-ink-dim">
                                The big nights{hauls.length > topHauls.length && (
                                  <span className="ml-2 font-normal text-ink-faint">top {topHauls.length} of {fmtNum(hauls.length)} games with 2+ goals</span>
                                )}
                              </h3>
                              <HaulCards hauls={topHauls} />
                            </div>
                          )}

                          <PlayerScoringArchive
                            playerId={id}
                            groups={scoredBySeason.map(([season, ms]) => ({ season, matches: ms }))}
                            renderExtra={goalExtra}
                          />
                        </>
                      )}
                    </>
                  )}
                </section>
              </div>
            ),
          },
          {
            id: "transfers",
            label: "Transfers",
            content: (
              <section>
                <SectionHead title="Transfer record" aside={transfers.length > 0 ? `${fmtNum(transfers.length)} recorded` : undefined} />
                {transfers.length > 0 ? (
                  <PlayerTransferRecord transfers={transfers} careerYears={careerYears} />
                ) : (
                  <p className="rounded-lg border border-line bg-panel px-4 py-6 text-center text-sm text-ink-dim">
                    No recorded transfers yet.
                  </p>
                )}
              </section>
            ),
          },
        ]}
      />
      </div>

      <PlayerDataCoverage
        coveredSeasons={coveredSeasons.length}
        totalSeasons={bySeason.length}
        curatedTotals={curatedTotals}
        hasPartnerships={partnerships.length > 0}
        defensiveProfile={defensiveProfile}
      />

      <p className="text-sm">
        <Link href="/players" className="text-devil-bright hover:underline focus-ring">← All players</Link>
      </p>
      <RecordNext kind="player" id={id} />
    </div>
  );
}

/** One collapsed footnote for every data lane on the player page — replaces repeated section notes. */
function PlayerDataCoverage({
  coveredSeasons,
  totalSeasons,
  curatedTotals,
  hasPartnerships,
  defensiveProfile = false,
}: {
  coveredSeasons: number;
  totalSeasons: number;
  curatedTotals: CuratedTotals | null;
  hasPartnerships: boolean;
  defensiveProfile?: boolean;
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
          <span className="font-medium text-ink">Club record</span> — verified competitive{" "}
          {defensiveProfile ? "apps, starts, and defensive record" : "goals, apps, and starts"} in the hero plate.
          Recorded splits below are drawn from match coverage we can evidence, not necessarily a full career total.
        </p>

        {defensiveProfile && (
          <p className="text-xs text-ink-dim">
            <span className="font-medium text-ink">Defensive record</span> — {DEFENSIVE_CLEAN_SHEET_NOTE}
          </p>
        )}

        {totalSeasons > 0 && (
          <CoverageNote
            className="!mt-0"
            slice="all competitions, per season"
            count={{
              covered: coveredSeasons,
              total: totalSeasons,
              noun: "seasons carry lineup coverage",
              note: defensiveProfile
                ? "apps reflect local data; clean sheets and conceded are from matches started"
                : "apps and assists reflect local data, so empty cells are coverage gaps, not zero",
            }}
          />
        )}

        {curatedTotals && (
          <CoverageNote
            className="!mt-0"
            slice="curated goals, assists, and goal types, 1987–2015"
            coverage={`${fmtNum(curatedTotals.goals)} goals and ${fmtNum(curatedTotals.assists)} assists across ${fmtNum(curatedTotals.seasons)} seasons; hand-curated, not exhaustive, and not match-attributed.`}
            evidenceHref={curatedTotals.source_url ?? undefined}
            evidenceLabel="Tableau source"
          />
        )}

        {hasPartnerships && (
          <CoverageNote
            className="!mt-0"
            slice="recorded match-event assists, both directions"
            coverage="goals where both scorer and assister are recorded; curated season assists are not pairwise and are excluded here."
          />
        )}
    </div>
    </details>
  );
}
