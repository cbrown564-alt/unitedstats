import { BusbyReview } from "@/components/EuropeanCup1968";
import { SeasonResults, SeasonReview, SeasonLead } from "@/components/SeasonReview";
import Link from "next/link";
import { matchHref, opponentHref, seasonHref } from "@/lib/publishedHref";
import type { Metadata } from "@/src/rt/metadata";
import { notFound } from "next/navigation";
import {
  seasonMatches,
  allSeasons,
  seasonsIndex,
  seasonLeagueTable,
  type MatchRow,
  type SeasonSummary,
} from "@/lib/queries";
import { matchesSequence } from "@/lib/trails";
import { seasonNarrative, seasonCupAwards } from "@/lib/narrative";
import { MatchList } from "@/components/MatchList";
import { CupRun } from "@/components/CupRun";
import type { CampaignTier } from "@/components/CampaignVerdict";
import { SeasonCompetitionLane } from "@/components/seasons/SeasonCompetitionLane";
import { buildCupRun } from "@/lib/cupRun";
import { ResultSpine } from "@/components/charts/ResultSpine";
import { LapKey } from "@/components/glyphs/cord/KeyGlyphs";
import { DetailSectionTabs } from "@/components/mobile/DetailSectionTabs";
import { SectionHead } from "@/components/SectionHead";
import { CoverageNote } from "@/components/CoverageNote";
import { LeagueTable } from "@/components/LeagueTable";
import { SeasonLapPlay } from "@/components/seasons/SeasonLapPlay";
import { fmtNum, clubName, tallyWdl, fmtRound } from "@/lib/format";
import { jsonLdHtml, seasonJsonLd } from "@/lib/structuredData";
import { sampleStaticIds } from "@/lib/static-build";
import { sitemapSeasonIds } from "@/lib/discovery";
import { seasonSeoDescription, seasonSeoTitle, recordSeoMetadata } from "@/lib/seo";

// Sampled SSG (see lib/static-build): preview builds prerender a subset, so
// non-sampled ids render on demand; full builds prerender every id, leaving only
// missing ids to fall through to notFound(). Must be a static literal for Next.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ season: string }> }): Promise<Metadata> {
  const { season } = await params;
  return recordSeoMetadata(`/seasons/${season}`, seasonSeoTitle(season), seasonSeoDescription(season));
}

export async function generateStaticParams() {
  return sampleStaticIds(sitemapSeasonIds()).map((season) => ({ season }));
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
}

/**
 * The verdict of a competition campaign — the line that turns a flat match list
 * into a season-within-the-season. League uses the final table position; a cup
 * states the trophy (won/lost final) or the furthest round reached.
 *
 * `tier` grades the achievement so the lane can render it at the right weight
 * (see {@link CampaignVerdict}): `silverware` (a trophy — title or cup won) and
 * `final-loss` (runners-up) are the critical outcomes that earn a medal + an
 * accented lane; everything else is a `neutral` placing stated quietly.
 */
function campaignOutcome(
  summary: SeasonSummary | undefined,
  list: MatchRow[],
  awards: Set<string>,
): { label: string; tier: CampaignTier } | null {
  if (summary?.type === "league") {
    if (summary.position == null) return null;
    return summary.position === 1
      ? { label: "Champions", tier: "silverware" }
      : {
          label: `${ordinal(summary.position)}${summary.league_size ? ` of ${summary.league_size}` : ""}`,
          tier: "neutral",
        };
  }
  if (list.some((m) => awards.has(m.id))) return { label: "Winners", tier: "silverware" };
  const isFinal = (r: string | null) => !!r && /final/i.test(r) && !/(semi|quarter)/i.test(r);
  const final = list.at(-1);
  if (final && isFinal(final.round) && final.outcome === "L") {
    return { label: "Runners-up", tier: "final-loss" };
  }
  const round = summary?.furthest_round ?? list[list.length - 1]?.round ?? null;
  return round ? { label: fmtRound(round), tier: "neutral" } : null;
}

export default async function SeasonPage({ params }: { params: Promise<{ season: string }> }) {
  const { season } = await params;
  const matches = seasonMatches(season);
  if (matches.length === 0) notFound();

  // The full final table United played in that season (every club) — rendered as
  // context below the plate. Null for cup-only seasons or the rare source gap.
  const leagueTable = seasonLeagueTable(season);

  const seasons = allSeasons(); // desc
  const idx = seasons.indexOf(season);
  const newer = idx > 0 ? seasons[idx - 1] : null;
  const older = idx >= 0 && idx < seasons.length - 1 ? seasons[idx + 1] : null;

  // Matches arrive date-ordered, so competitions group by order of first appearance.
  const byComp = new Map<string, MatchRow[]>();
  for (const m of matches) {
    const list = byComp.get(m.competition_name) ?? [];
    list.push(m);
    byComp.set(m.competition_name, list);
  }

  const p = matches.length;
  const { w, d, l } = tallyWdl(matches);
  const gf = matches.reduce((a, m) => a + m.gf, 0);
  const ga = matches.reduce((a, m) => a + m.ga, 0);

  const compSummaries = seasonsIndex().filter((s) => s.season === season);
  const summaryByName = new Map(compSummaries.map((s) => [s.competition_name, s]));
  const league = compSummaries.find((s) => s.type === "league");
  const champions = league?.position === 1;

  const awards = seasonCupAwards(season);
  const cups = matches.filter((m) => awards.has(m.id));
  const trophies = cups.length + Number(champions);
  const year = season.replace("-", "–");
  const headline =
    season === "1998-99"
      ? "The Treble"
      : champions
        ? `${league.competition_name} champions`
        : cups.length
          ? `${cups.at(-1)!.competition_name} winners`
          : league?.position
            ? `${ordinal(league.position)} in the ${league.competition_name}`
            : `${clubName(matches[0].date)}, ${year}`;
  const leagueResults = matches.filter((m) => m.competition_type === "league").map((m) => m.result);
  const sequence = p >= 24 ? matchesSequence({ season }) : [];

  const jsonLd = seasonJsonLd(season, {
    played: p,
    wins: w,
    draws: d,
    losses: l,
    goalsFor: gf,
    goalsAgainst: ga,
    leaguePosition: league?.position ?? null,
  });

  const isEuropeanCupYear = season === "1967-68";
  return (
    <div className="annual-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      <nav className="detail-breadcrumb flex flex-wrap items-center gap-y-0.5" aria-label="Breadcrumb">
        <Link href="/seasons" className="hover:text-devil-bright focus-ring">
          Seasons
        </Link>
        {older && (
          <>
            <span className="mx-1.5 text-ink-faint/70" aria-hidden>
              ·
            </span>
            <Link
              href={seasonHref(older)}
              prefetch={false}
              className="hover:text-devil-bright focus-ring"
              aria-label={`Previous season ${older}`}
            >
              ← {older}
            </Link>
          </>
        )}
        <span className="mx-1.5 text-ink-faint/70" aria-hidden>
          ·
        </span>
        <span className="text-ink-dim">{season}</span>
        {newer && (
          <>
            <span className="mx-1.5 text-ink-faint/70" aria-hidden>
              ·
            </span>
            <Link
              href={seasonHref(newer)}
              prefetch={false}
              className="hover:text-devil-bright focus-ring"
              aria-label={`Next season ${newer}`}
            >
              {newer} →
            </Link>
          </>
        )}
      </nav>

      <SeasonReview competitions={byComp} matches={matches}>
        {isEuropeanCupYear ? (
          <BusbyReview />
        ) : (
          <SeasonLead
            matches={matches}
            headline={headline}
            awards={cups}
            narrative={seasonNarrative(season, trophies > 0)}
          />
        )}
      </SeasonReview>
      <DetailSectionTabs
        defaultTab="overview"
        ariaLabel="Season sections"
        idPrefix="season"
        edgeTabs
        tabs={[
          {
            id: "overview",
            label: "Overview",
            content: (
              <div className="space-y-8">
                <div className={leagueTable ? "annual-overview" : "annual-overview annual-overview-only"}>
                  <SeasonResults matches={matches} competitions={byComp} />
                  {leagueTable && (
                    <div className="px-4 sm:px-0">
                      <LeagueTable
                        table={leagueTable}
                        season={season}
                        opponentHrefs={Object.fromEntries(
                          leagueTable.rows.flatMap((row) =>
                            row.opponent_id ? [[row.opponent_id, opponentHref(row.opponent_id)]] : [],
                          ),
                        )}
                      />
                    </div>
                  )}
                </div>
                {sequence.length >= 24 && (
                  <section className="px-4 sm:px-0">
                    <details className="paper-disclosure">
                      <summary>Form across all {fmtNum(p)} matches</summary>
                      {leagueResults.length >= 10 && (
                        <div className="flex items-center gap-4">
                          <SeasonLapPlay
                            results={leagueResults}
                            champions={champions}
                            season={season}
                            caption="league"
                            size={152}
                          />
                          <LapKey />
                        </div>
                      )}
                      <div className="-mx-4 rounded-none border-x-0 border-y border-line bg-panel p-4 sm:mx-0 sm:rounded-xl sm:border sm:p-5">
                        <ResultSpine matches={sequence} subject={`United ${season}`} hrefForMatch={matchHref} />
                        <p className="mt-2 text-[11px] leading-4 text-ink-dim">
                          Every match in order — wins above the line, losses below, bar height the goal margin.
                        </p>
                      </div>
                    </details>
                  </section>
                )}
              </div>
            ),
          },
          {
            id: "competitions",
            label: "Competitions",
            content: (
              <section>
                <div className="px-4 sm:px-0">
                  <SectionHead
                    title="Competitions"
                    aside={trophies > 0 ? `${byComp.size} entered · ${trophies} won` : `${byComp.size} entered`}
                  />
                </div>
                <div className="divide-y divide-line sm:space-y-2 sm:divide-y-0">
                  {[...byComp.entries()].map(([comp, list]) => {
                    const outcome = campaignOutcome(summaryByName.get(comp), list, awards);
                    const run = list[0].competition_type !== "league" ? buildCupRun(list) : null;
                    const bracket = run && run.stages.length >= 2 ? run.stages : null;
                    return (
                      <SeasonCompetitionLane
                        key={comp}
                        name={comp}
                        competitionId={list[0].competition_id}
                        competitionType={list[0].competition_type}
                        matches={list}
                        summary={summaryByName.get(comp)}
                        outcome={outcome}
                      >
                        {bracket ? <CupRun stages={bracket} /> : <MatchList matches={list} />}
                      </SeasonCompetitionLane>
                    );
                  })}
                </div>
                <CoverageNote
                  className="px-4 sm:px-0"
                  slice="every competitive match this season, grouped by competition."
                  coverage="Result data is complete; recorded goalscorer and lineup coverage vary by era."
                />
              </section>
            ),
          },
        ]}
      />
    </div>
  );
}
