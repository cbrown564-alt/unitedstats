import { MatchReport, MatchHeading } from "@/components/match/MatchReport";
import { DetailBreadcrumb } from "@/components/DetailBreadcrumb";
import { fixtureLinks } from "@/lib/fixtureLinks";
import { RecordNext } from "@/components/record/RecordNext";
import Link from "next/link";
import { matchHref, opponentHref, seasonHref } from "@/lib/publishedHref";
import type { Metadata } from "@/src/rt/metadata";
import { notFound } from "next/navigation";
import {
  matchById,
  eventsForMatch,
  lineupForMatch,
  eloForMatch,
  h2hBefore,
  formBefore,
  sourcesForMatch,
} from "@/lib/queries";
import { similarMatches } from "@/lib/trails";
import { fmtNum, homeAwayLabel, stadiumLabel, clubName, pct } from "@/lib/format";
import { matchSeoDescription, matchSeoTitle, recordSeoMetadata } from "@/lib/seo";

import { ResultBadge } from "@/components/ResultBadge";

import type { ReactNode } from "react";
import { MatchList } from "@/components/MatchList";
import { EloWinBar } from "@/components/EloWinBar";
import { WdlBar } from "@/components/WdlBar";

import { MatchSectionTabs } from "@/components/match/MatchSectionTabs";
import { jsonLdHtml, matchJsonLd } from "@/lib/structuredData";
import { sitemapMatchIds } from "@/lib/discovery";
import { matchCorrectionInventory, correctionPrefillMap } from "@/lib/correctionInventory";
import { MatchCorrectionProvider, MatchCorrectionTrustBand } from "@/components/match/MatchCorrection";
import { MatchDetailCard } from "@/components/match/MatchCorrectionPickables";
import { matchFieldPath } from "@/lib/matchCorrectionPaths";

// Featured fixtures have a static route. Other fixtures use the same report in /record.
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const m = matchById(id);
  if (!m) return {};
  return recordSeoMetadata(`/match/${id}`, matchSeoTitle(m), matchSeoDescription(m));
}

export function generateStaticParams() {
  return sitemapMatchIds().map((id) => ({ id }));
}

function DetailCard({
  label,
  value,
  href,
  mono = false,
}: {
  label: string;
  value: ReactNode;
  href?: string;
  mono?: boolean;
}) {
  const body = (
    <>
      <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">{label}</div>
      <div
        className={`mt-1.5 break-words text-[15px] font-medium leading-snug text-ink ${mono ? "stat-num tabular-nums" : ""} ${href ? "group-hover/detail:text-devil-bright" : ""}`}
      >
        {value}
      </div>
    </>
  );
  const base = "min-w-0 rounded-lg border border-line bg-panel px-4 py-3";
  return href ? (
    <Link
      href={href}
      className={`group/detail relative block ${base} transition-colors hover:border-devil/50 focus-ring`}
    >
      {body}
      <span
        aria-hidden
        className="absolute right-3 top-3 text-xs text-ink-faint opacity-0 transition-opacity group-hover/detail:opacity-100"
      >
        →
      </span>
    </Link>
  ) : (
    <div className={base}>{body}</div>
  );
}

export default async function MatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = matchById(id);
  if (!m) notFound();
  const events = eventsForMatch(id);
  const lineup = lineupForMatch(id);
  const elo = eloForMatch(id);
  const h2h = h2hBefore(m.opponent_id, m.date);
  const form = formBefore(m.date, 6);
  const sources = sourcesForMatch(id);
  const club = clubName(m.date);

  const similar = similarMatches(m, 6);
  const correctionInventory = matchCorrectionInventory(id);
  const prefillByPath = correctionInventory ? correctionPrefillMap(correctionInventory) : {};
  const trustNote =
    sources.length > 0
      ? `Supported by ${new Set(sources.map((source) => source.id)).size} source entries and the canonical match record. Coverage varies by field.`
      : "From the canonical match record; no source detail is attached here.";

  const jsonLd = matchJsonLd(m, sources);

  const sourceSummary = sources.reduce((acc, source) => {
    const cur = acc.get(source.id) ?? {
      label: source.label,
      url: source.url,
      kind: source.kind,
      facets: [] as string[],
    };
    cur.facets.push(`${source.facet}${source.confidence === "complete" ? "" : `:${source.confidence}`}`);
    acc.set(source.id, cur);
    return acc;
  }, new Map<string, { label: string; url: string | null; kind: string; facets: string[] }>());

  const matchPanel = (
    <MatchReport match={m} events={events} lineup={lineup} previousMeetings={h2h.p} seasonPath={seasonHref(m.season)}>
      <MatchCorrectionTrustBand trustNote={trustNote} />
    </MatchReport>
  );

  const matchDetailsBody = (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <MatchDetailCard
          fieldPath={matchFieldPath(id, "stadium")}
          label="Stadium"
          value={stadiumLabel(m.stadium_name)}
        />
        <MatchDetailCard
          fieldPath={matchFieldPath(id, "attendance")}
          label="Attendance"
          value={m.attendance ? fmtNum(m.attendance) : "—"}
          mono
        />
        <DetailCard
          label="Manager"
          value={m.manager_name ?? "—"}
          href={m.manager_id && m.manager_name ? `/manager/${m.manager_id}` : undefined}
        />
        <MatchDetailCard
          fieldPath={matchFieldPath(id, "competition")}
          label="Competition"
          value={m.competition_name}
          href={`/matches?competition=${m.competition_id}`}
        />
      </div>
      <MatchCorrectionTrustBand trustNote={trustNote} />
      {m.notes && <p className="max-w-2xl text-sm italic text-ink-dim">{m.notes}</p>}
      {elo && (
        <EloWinBar
          club={club}
          opponentName={m.opponent_name}
          eloPre={elo.elo_pre}
          oppEloPre={elo.opp_elo_pre}
          expected={elo.expected}
          eloPost={elo.elo_post}
        />
      )}
    </div>
  );

  // Secondary sections share the central spine: centred and held to one column
  // so the page reads as a single thread from the floodlit score down, rather
  // than a tight centred lineup followed by a full-width detail strip snapping
  // left. The story column above (timeline/lineup) sits a touch tighter; both
  // centre on the same axis.
  const detailsPanel = <div className="max-w-3xl">{matchDetailsBody}</div>;

  const contextBody = (
    <div className="space-y-8">
      {/* Mobile: everything on this tab centres on one axis — headings, bars,
          badges and captions. Desktop keeps the two-column split (head-to-head
          left, recent form packed right). */}
      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <h3 className="display mb-3 text-center text-lg sm:text-left">Previous head-to-head results</h3>
          {h2h.p > 0 ? (
            <div className="space-y-3">
              <WdlBar w={h2h.w} d={h2h.d} l={h2h.l} size="md" variant="stacked" showLabels />
              <p className="text-center text-xs text-ink-dim sm:text-left">
                {h2h.p} previous meeting{h2h.p === 1 ? "" : "s"} with {m.opponent_name} · {pct(h2h.w, h2h.p)} win rate
              </p>
            </div>
          ) : (
            <p className="text-center text-sm text-ink-dim sm:text-left">
              First recorded meeting with {m.opponent_name}.
            </p>
          )}
        </div>
        <div className="text-center sm:text-right">
          <h3 className="display mb-3 text-lg">Previous matches</h3>
          {/* Mobile: the six badges sit tight and centred. Desktop: packed right,
              opposite the head-to-head column. */}
          <div className="flex justify-center gap-1.5 sm:justify-end">
            {form.map((f) => (
              <Link
                key={f.id}
                href={matchHref(f.id)}
                prefetch={false}
                title={`${f.date} ${homeAwayLabel(f.venue)} ${f.opponent_name} ${f.gf}-${f.ga}`}
                className="focus-ring"
              >
                <ResultBadge result={f.result} outcome={f.outcome} />
              </Link>
            ))}
            {form.length === 0 && <span className="text-sm text-ink-dim">First recorded match</span>}
          </div>
        </div>
      </div>
      {similar.length > 0 && (
        <div>
          <h3 className="display mb-3 text-center text-lg sm:text-left">This exact result, before</h3>
          <MatchList matches={similar} showSeason />
          <p className="mt-2 text-center text-xs text-ink-dim sm:text-left">
            Other {m.venue === "A" ? "away" : m.venue === "H" ? "home" : "neutral"} meetings with {m.opponent_name} that
            finished {m.gf}–{m.ga}.{" "}
            <Link href={opponentHref(m.opponent_id)} className="text-devil-bright hover:underline focus-ring">
              Full head-to-head →
            </Link>
          </p>
        </div>
      )}
    </div>
  );

  const contextPanel = <div className="max-w-3xl">{contextBody}</div>;

  const sourcesBody = (
    <div className="grid gap-2 sm:grid-cols-2">
      {[...sourceSummary.entries()].map(([sourceId, s]) => (
        <div key={sourceId} className="rounded-lg border border-line bg-panel px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              {s.url ? (
                <a href={s.url} className="font-medium hover:text-devil-bright focus-ring">
                  {s.label}
                </a>
              ) : (
                <span className="font-medium">{s.label}</span>
              )}
              <div className="mt-0.5 text-xs uppercase tracking-wider text-ink-dim">{s.kind}</div>
            </div>
            <Link href="/data" className="text-xs text-devil-bright hover:underline focus-ring">
              Data
            </Link>
          </div>
          <p className="mt-2 text-xs text-ink-dim">{s.facets.sort().join(", ")}</p>
        </div>
      ))}
    </div>
  );

  const sourcesPanel = sources.length > 0 ? <div className="max-w-3xl">{sourcesBody}</div> : null;

  return (
    <MatchCorrectionProvider matchId={id} prefillByPath={prefillByPath}>
      <div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
        <MatchSectionTabs
          defaultTab="goals"
          stickyHead={
            <>
              <MatchHeading match={m} events={events} path={`/match/${id}`} seasonPath={seasonHref(m.season)} />
              <DetailBreadcrumb
                sticky={false}
                segments={[
                  { label: "Match archive", href: "/matches" },
                  { label: m.season, href: `/matches?season=${m.season}` },
                  { label: "This match" },
                ]}
              />
            </>
          }
          tabs={[
            {
              id: "goals",
              label: "Match",
              content: matchPanel,
            },
            { id: "details", label: "Details", content: detailsPanel },
            { id: "context", label: "Previous", content: contextPanel },
            { id: "sources", label: "Sources", content: sourcesPanel },
          ]}
        />
        <RecordNext kind="match" id={id} links={fixtureLinks(m, events)} />
      </div>
    </MatchCorrectionProvider>
  );
}
