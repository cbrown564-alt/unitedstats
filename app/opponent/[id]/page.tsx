import { EntityRediscoveryRail } from "@/components/EntityRediscoveryRail";
import { rediscoveryForEntity } from "@/lib/rediscovery";
import Link from "next/link";
import { sampleStaticIds } from "@/lib/static-build";
import type { Metadata } from "@/src/rt/metadata";
import { notFound } from "next/navigation";
import { opponentById, opponentMatches, opponentSeasonRecords } from "@/lib/queries";
import {
  longestStreak,
  notableMatches,
  opponentCupRecord,
  opponentResultSequence,
  opponentVenueSplits,
  streakResults,
} from "@/lib/trails";
import { seasonHref } from "@/lib/publishedHref";
import { OpponentProfile, MeetingList } from "@/components/IdentityPlate";
import { DetailBreadcrumb } from "@/components/DetailBreadcrumb";
import { DetailSectionTabs } from "@/components/mobile/DetailSectionTabs";
import { RunCallouts, type Run } from "@/components/RunCallouts";
import { MatchArchive } from "@/components/MatchArchive";
import { NotableMatches } from "@/components/NotableMatches";
import { RivalryCord } from "@/components/RivalryCord";
import { CoverageNote } from "@/components/CoverageNote";
import { EvidenceLink } from "@/components/EvidenceLink";
import { SectionHead } from "@/components/SectionHead";
import { enrichOpponentSeasons, opponentBestSeason } from "@/lib/opponentSeasonHighlights";
import { fmtNum, homeAwayLabel } from "@/lib/format";
import { queryString } from "@/lib/url";
import { jsonLdHtml, opponentJsonLd } from "@/lib/structuredData";
import { sitemapOpponentIds } from "@/lib/discovery";
import { opponentSeoDescription, opponentSeoTitle, recordSeoMetadata } from "@/lib/seo";
import { UpcomingMeetingNote } from "@/components/UpcomingMeetingNote";

// Sampled SSG (see lib/static-build): preview builds prerender a subset, so
// non-sampled ids render on demand; full builds prerender every id, leaving only
// missing ids to fall through to notFound(). Must be a static literal for Next.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const o = opponentById(id);
  if (!o) return {};
  return recordSeoMetadata(`/opponent/${id}`, opponentSeoTitle(o), opponentSeoDescription(o));
}

export function generateStaticParams() {
  return sampleStaticIds(sitemapOpponentIds()).map((id) => ({ id }));
}

export default async function OpponentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = opponentById(id);
  if (!o) notFound();
  const total = o.p;
  const allMatches = opponentMatches(id);
  const venues = opponentVenueSplits(id);
  const cup = opponentCupRecord(id);
  const sequence = opponentResultSequence(id);
  const bySeason = enrichOpponentSeasons(opponentSeasonRecords(id));
  const unbeaten = longestStreak(sequence, "unbeaten");
  const winless = longestStreak(sequence, "winless");

  const runs: Run[] = [
    unbeaten && unbeaten.length >= 3
      ? {
          n: unbeaten.length,
          label: "unbeaten",
          tone: "text-win",
          from: unbeaten.from,
          to: unbeaten.to,
          kind: "unbeaten" as const,
          results: streakResults(sequence, unbeaten, "unbeaten"),
        }
      : null,
    winless && winless.length >= 3
      ? {
          n: winless.length,
          label: "without a win",
          tone: "text-loss",
          from: winless.from,
          to: winless.to,
          kind: "winless" as const,
          results: streakResults(sequence, winless, "winless"),
        }
      : null,
  ].filter((r) => r != null);

  const notable = notableMatches(sequence, [
    { streak: unbeaten, noun: "unbeaten run" },
    { streak: winless, noun: "run without a win" },
  ]);

  const bestSeason = opponentBestSeason(bySeason);
  const compact = total <= 20;
  const venueRows = venues.map((record) => ({
    record,
    label: homeAwayLabel(record.venue),
    href: `/matches?opponent=${id}&venue=${record.venue}`,
  }));
  const jsonLd = opponentJsonLd(o);

  return (
    <div className="annual-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      <DetailBreadcrumb segments={[{ label: "Head to head" }, { label: o.name }]} />
      <div className="space-y-4">
        <OpponentProfile
          opponent={o}
          matches={allMatches}
          venues={venueRows}
          highlight={
            bestSeason && bestSeason.p > 1 && total > 3 ? (
              <p>
                In <Link href={seasonHref(bestSeason.season)}>{bestSeason.season.replace("-", "–")}</Link> United won{" "}
                {bestSeason.w} of {bestSeason.p} meetings.
              </p>
            ) : null
          }
        />
        <UpcomingMeetingNote opponentId={id} />
        <DetailSectionTabs
          defaultTab="overview"
          ariaLabel="Head-to-head sections"
          idPrefix="opponent"
          tabs={[
            {
              id: "overview",
              label: compact ? "Meetings" : "Overview",
              content: (
                <div className="space-y-6">
                  {compact ? (
                    <MeetingList matches={allMatches} />
                  ) : (
                    <MeetingList matches={allMatches.slice(0, 8)} recent />
                  )}
                  {!compact && (
                    <EntityRediscoveryRail kind="opponent" id={id} prompt={rediscoveryForEntity("opponent", id)} />
                  )}
                  {cup.p > 0 && cup.p < total && (
                    <p className="text-sm">
                      <Link className="underline" href={`/matches?opponent=${id}&type=cup`}>
                        Cup meetings
                      </Link>{" "}
                      · {cup.p} played · {cup.w} won · {cup.d} drawn · {cup.l} lost · {cup.gf} for, {cup.ga} against
                    </p>
                  )}
                  {sequence.length >= 4 && (
                    <details className="paper-disclosure">
                      <summary>{runs.length ? "Form and longest runs" : "Form across meetings"}</summary>
                      <RivalryCord meetings={sequence} opponent={o.name} />
                      {runs.length > 0 && <RunCallouts runs={runs} />}
                    </details>
                  )}
                </div>
              ),
            },
            {
              id: "matches",
              label: "Matches",
              content: compact ? null : (
                <section>
                  <SectionHead title="Matches" aside={`${fmtNum(total)} on record`} />
                  <NotableMatches matches={notable} sequence={sequence} subject={`United v ${o.name}`} />
                  <div className="mb-3 flex justify-end">
                    <EvidenceLink href={`/matches?opponent=${id}`} label="Open in The Form Book →" />
                  </div>
                  <MatchArchive
                    matches={allMatches}
                    accentResult
                    hrefForSeason={(season) => `/matches${queryString({ opponent: id, season })}`}
                  />
                </section>
              ),
            },
          ]}
        />
      </div>

      <OpponentDataCoverage opponentId={id} opponentName={o.name} matchCount={total} hasCupMeetings={cup.p > 0} />
    </div>
  );
}

function OpponentDataCoverage({
  opponentId,
  opponentName,
  matchCount,
  hasCupMeetings,
}: {
  opponentId: string;
  opponentName: string;
  matchCount: number;
  hasCupMeetings: boolean;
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
          <span className="font-medium text-ink">Club record</span> — competitive results from United’s perspective.
          These figures cover every recorded meeting against {opponentName} ({fmtNum(matchCount)} total).
        </p>

        <CoverageNote
          className="!mt-0"
          slice="venue splits"
          coverage="every meeting against this opponent, cut by home, away, and neutral."
          evidenceHref={`/matches?opponent=${opponentId}&venue=A`}
          evidenceLabel="Away meetings →"
        />

        {hasCupMeetings && (
          <CoverageNote
            className="!mt-0"
            slice="cup meetings"
            coverage="non-league competitions, including group stages."
            evidenceHref={`/matches?opponent=${opponentId}&type=cup`}
            evidenceLabel="Cup ties →"
          />
        )}

        <CoverageNote
          className="!mt-0"
          slice="match archive"
          coverage={`every competitive meeting against ${opponentName}, all competitions, newest first.`}
          evidenceHref={`/matches?opponent=${opponentId}`}
          evidenceLabel="Match browser →"
        />
      </div>
    </details>
  );
}
