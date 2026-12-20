"use client";

import Link from "next/link";
import { assistSeason } from "@/lib/assistCoverage";
import { trackProductEvent } from "@/lib/analytics";

import { RecordNext } from "./RecordNext";
import { MatchHeading, MatchReport } from "@/components/match/MatchReport";
import { DetailSectionTabs } from "@/components/mobile/DetailSectionTabs";
import { DetailBreadcrumb } from "@/components/DetailBreadcrumb";
import { EditionLine } from "@/components/Annual";
import { recordHref } from "@/lib/recordHref";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { EventRow, LineupRow, MatchRow, MatchSourceRecord, OpponentRecord, PlayerTotals } from "@/lib/queries";
import { clubName, fmtDateLong, fmtNum, homeAwayLabel } from "@/lib/format";

type Kind = "match" | "player" | "opponent";
type MatchRecord = {
  match: MatchRow;
  continuations?: import("@/lib/recordStories").RecordStory[];
  events: EventRow[];
  lineup: LineupRow[];
  elo: { elo_pre: number; elo_post: number; opp_elo_pre: number; expected: number } | null;
  sources: MatchSourceRecord[];
};
type PlayerRecord = {
  player: PlayerTotals;
  seasons: { season: string; apps: number; starts: number; goals: number; assists: number; minutes: number }[];
};
type RecordData = MatchRecord | PlayerRecord | OpponentRecord;

function recordUrl(kind: Kind, id: string): string {
  if (kind === "opponent") return "/api/v1/opponents";
  return `/api/v1/${kind === "match" ? "matches" : "players"}/${encodeURIComponent(id)}`;
}

export function RecordClient() {
  const pathname = usePathname();
  const params = useSearchParams();
  const [retry, setRetry] = useState(0);
  const legacyMatch = pathname.match(/^\/(match|player|opponent)\/([^/]+)\/?$/);
  const legacy = legacyMatch ? { kind: legacyMatch[1] as Kind, id: decodeURIComponent(legacyMatch[2]!) } : null;
  const kind = (params.get("kind") as Kind | null) ?? legacy?.kind ?? null;
  const id = params.get("id") ?? legacy?.id ?? "";
  const [state, setState] = useState<{ key: string; data?: RecordData; error?: string }>({ key: "" });
  const key = `${kind}:${id}`;

  useEffect(() => {
    if (!id || !kind || !["match", "player", "opponent"].includes(kind)) return;
    const controller = new AbortController();
    fetch(recordUrl(kind, id), { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok)
          throw new Error(response.status === 404 ? "This record was not found." : "The record could not be loaded.");
        const envelope = (await response.json()) as { data: RecordData | OpponentRecord[] };
        const value = envelope.data;
        if (kind === "opponent") {
          const opponent = (value as OpponentRecord[]).find((row) => row.id === id);
          if (!opponent) throw new Error("This record was not found.");
          return opponent;
        }
        return value as RecordData;
      })
      .then((data) => {
        if (!controller.signal.aborted) setState({ key, data });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          setState({ key, error: error instanceof Error ? error.message : "The record could not be loaded." });
      });
    return () => controller.abort();
  }, [id, kind, key, retry]);

  useEffect(() => {
    if (state.key === key && state.data && kind) trackProductEvent("record_view", { kind, id });
  }, [state, key, kind, id]);

  if (!id || !kind || !["match", "player", "opponent"].includes(kind)) {
    return (
      <RecordFrame title="Archive record">
        <p>
          Choose a match from{" "}
          <Link href="/matches" className="text-devil-bright hover:underline">
            the fixture record
          </Link>
          .
        </p>
      </RecordFrame>
    );
  }
  if (state.key !== key)
    return (
      <RecordFrame title="Archive record">
        <p role="status">Opening the record…</p>
      </RecordFrame>
    );
  if (state.error)
    return (
      <RecordFrame title="Record unavailable">
        <p role="alert">{state.error}</p>
        <button
          className="mt-4 min-h-11 rounded border border-line px-4"
          onClick={() => {
            setState({ key: "" });
            setRetry((n) => n + 1);
          }}
        >
          Try again
        </button>
        <p className="mt-4">
          <Link href="/matches" className="text-devil-bright hover:underline">
            Search the fixture record
          </Link>
        </p>
      </RecordFrame>
    );
  if (!state.data)
    return (
      <RecordFrame title="Archive record">
        <p role="status">Opening the record…</p>
      </RecordFrame>
    );

  if (kind === "match") return <MatchRecordView data={state.data as MatchRecord} />;
  if (kind === "player") return <PlayerRecordView data={state.data as PlayerRecord} />;
  return <OpponentRecordView data={state.data as OpponentRecord} />;
}

function RecordFrame({
  title,
  eyebrow = "Fixture record",
  children,
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    document.title = `${title} · Red Thread`;
  }, [title]);
  return (
    <section className="mx-auto max-w-4xl space-y-7 pb-16">
      <nav aria-label="Record navigation" className="flex flex-wrap gap-5 text-sm text-devil-bright">
        <Link href="/matches">← Match archive</Link>
        <Link href="/players">Players</Link>
        <Link href="/stories">Stories</Link>
      </nav>
      <header className="border-b border-line pb-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-devil-bright">{eyebrow}</p>
        <h1 className="paper-section-title">{title}</h1>
      </header>
      {children}
    </section>
  );
}

function MatchRecordView({ data }: { data: MatchRecord }) {
  const { match, events, lineup, elo, sources } = data;
  const club = clubName(match.date);
  const away = match.venue === "A";
  const first = away ? match.opponent_name : club;
  const second = away ? club : match.opponent_name;
  const score = away ? `${match.ga}–${match.gf}` : `${match.gf}–${match.ga}`;
  const title = `${first} ${score} ${second}`;
  useEffect(() => {
    document.title = `${title} · Red Thread`;
  }, [title]);
  const seasonPath = `/seasons/${match.season}`;
  const sourceGroups = new Map<string, { source: MatchSourceRecord; facets: Set<string> }>();
  for (const source of sources) {
    const key = `${source.id}:${source.url ?? ""}`;
    const group = sourceGroups.get(key) ?? { source, facets: new Set<string>() };
    group.facets.add(`${source.facet} (${source.confidence})`);
    sourceGroups.set(key, group);
  }
  return (
    <div className="annual-page">
      <DetailSectionTabs
        defaultTab="goals"
        ariaLabel="Match sections"
        stickyHead={
          <>
            <MatchHeading match={match} events={events} path={recordHref("match", match.id)} seasonPath={seasonPath} />
            <DetailBreadcrumb
              sticky={false}
              segments={[
                { label: "Match archive", href: "/matches" },
                { label: match.season, href: `/matches?season=${match.season}` },
                { label: "This match" },
              ]}
            />
          </>
        }
        tabs={[
          {
            id: "goals",
            label: "Match",
            content: <MatchReport match={match} events={events} lineup={lineup} seasonPath={seasonPath} />,
          },
          {
            id: "details",
            label: "Details",
            content: (
              <div className="space-y-6 max-w-3xl">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <Fact label="Date" value={fmtDateLong(match.date)} />
                  <Fact label="Competition" value={match.competition_name} />
                  <Fact
                    label="Venue"
                    value={`${homeAwayLabel(match.venue)}${match.stadium_name ? ` · ${match.stadium_name}` : ""}`}
                  />
                  <Fact
                    label="Season"
                    value={
                      <Link
                        href={`/matches?season=${encodeURIComponent(match.season)}`}
                        className="text-devil-bright hover:underline"
                      >
                        {match.season}
                      </Link>
                    }
                  />
                  <Fact label="Round" value={match.round ?? "Not recorded"} />
                  <Fact
                    label="Attendance"
                    value={match.attendance == null ? "Not recorded" : fmtNum(match.attendance)}
                  />
                  {elo && (
                    <Fact label="Elo movement" value={`${Math.round(elo.elo_pre)} → ${Math.round(elo.elo_post)}`} />
                  )}
                </div>

                {match.notes && (
                  <section className="rounded-lg border border-line bg-pitch/40 p-5">
                    <h2 className="mb-2 text-lg font-semibold">Match notes</h2>
                    <p className="text-ink-dim">{match.notes}</p>
                  </section>
                )}

                <section>
                  <h2 className="mb-3 text-lg font-semibold">Recorded events</h2>
                  {events.length ? (
                    <ol className="divide-y divide-line text-sm">
                      {events.map((event, index) => (
                        <li key={`${event.seq}-${index}`} className="flex gap-4 py-2.5">
                          <span className="stat-num w-12 shrink-0 text-ink-faint">
                            {event.minute == null
                              ? "—"
                              : `${event.minute}${event.added_time ? `+${event.added_time}` : ""}′`}
                          </span>
                          <span>
                            <span className="font-medium">
                              {event.player_id && event.player_side === "united" ? (
                                <a
                                  className="text-devil-bright hover:underline"
                                  href={recordHref("player", event.player_id)}
                                >
                                  {event.player_display_name}
                                </a>
                              ) : event.player_display_name?.trim().startsWith(",") ? (
                                "Unknown player"
                              ) : (
                                (event.player_display_name ?? "Unknown player")
                              )}
                            </span>{" "}
                            <span className="text-ink-dim">
                              · {event.type.replace(/^opp-/, "").replaceAll("-", " ")} ·{" "}
                              {event.player_side === "united" ? "United" : "Opposition"}
                            </span>
                            {event.assist_display_name && (
                              <span className="block text-ink-faint">Assist: {event.assist_display_name}</span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="text-sm text-ink-dim">
                      No event detail is recorded for this match. The result itself remains in the complete fixture
                      record.
                    </p>
                  )}
                </section>
              </div>
            ),
          },
          {
            id: "sources",
            label: "Sources",
            content: (
              <section className="max-w-3xl">
                <h2 className="mb-2 text-lg font-semibold">Sources and coverage</h2>
                <p className="mb-3 text-sm text-ink-dim">
                  Result data is complete; event and lineup detail varies by match and era. Some links open a source
                  catalogue rather than a match-specific page.
                </p>
                {sourceGroups.size ? (
                  <ul className="space-y-3 text-sm">
                    {[...sourceGroups.values()].map(({ source, facets }) => (
                      <li key={`${source.id}:${source.url ?? ""}`}>
                        <span className="font-medium">
                          {source.url ? (
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-devil-bright hover:underline"
                            >
                              {source.label}
                            </a>
                          ) : (
                            source.label
                          )}
                        </span>
                        <span className="block text-ink-faint">{[...facets].join(" · ")}</span>
                        {source.source_note && <span className="block text-ink-dim">{source.source_note}</span>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-ink-dim">No source detail is attached to this match record.</p>
                )}
                <p className="mt-5 text-xs text-ink-faint">
                  Stable match ID: <span className="stat-num">{match.id}</span> ·{" "}
                  <Link href="/data" className="text-devil-bright hover:underline">
                    Download the complete dataset
                  </Link>
                </p>
              </section>
            ),
          },
        ]}
      />
      <RecordNext kind="match" id={match.id} season={match.season} links={data.continuations} />
    </div>
  );
}

function PlayerRecordView({ data }: { data: PlayerRecord }) {
  const { player, seasons } = data;
  const highestGoals = Math.max(0, ...seasons.map((season) => season.goals));
  const scoringSeasons = highestGoals > 0 ? seasons.filter((season) => season.goals === highestGoals) : [];
  useEffect(() => {
    document.title = `${player.name} · Red Thread`;
  }, [player.name]);
  return (
    <div className="annual-page">
      <header className="annual">
        <EditionLine path={recordHref("player", player.player_id)} title={player.name}>
          {["Player profile", player.position_label, player.career].filter(Boolean).join(" · ")}
        </EditionLine>
        <div className="annual-profile">
          {player.player_thumb_url?.startsWith("/") && player.player_image_page_url && player.player_image_license && (
            <figure>
              <img src={player.player_thumb_url} alt={player.name} width="240" height="240" />
              <figcaption>
                <a href={player.player_image_page_url}>Portrait source · {player.player_image_license}</a> (cropped,
                monochrome)
              </figcaption>
            </figure>
          )}
          <div className="annual-copy">
            <h1>{player.name}</h1>
            <p className="annual-totals">
              {[
                player.record_apps != null || player.lineup_apps
                  ? `${fmtNum(player.apps)} ${player.apps === 1 ? "appearance" : "appearances"}`
                  : null,
                player.record_goals != null || player.recorded_goals
                  ? `${fmtNum(player.goals)} ${player.goals === 1 ? "goal" : "goals"}`
                  : null,
                seasons.length && seasons.every(assistSeason) ? `${fmtNum(player.assists)} assists*` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {scoringSeasons.length > 0 && (
              <p>
                Highest recorded tally · {highestGoals} in {scoringSeasons.map((season) => season.season).join(", ")}
              </p>
            )}
            {player.lineup_apps > 0 ? (
              <p>
                <Link href={`/matches?player=${encodeURIComponent(player.player_id)}`}>
                  {player.lineup_apps} {player.lineup_apps === 1 ? "appearance" : "appearances"} in recorded line-ups →
                </Link>
              </p>
            ) : (
              <p>No line-ups are linked to this player.</p>
            )}
            <Link className="annual-more" href={recordHref("player", player.player_id)}>
              Full profile →
            </Link>
          </div>
        </div>
      </header>
      {seasons.length > 0 && (
        <p className="text-sm text-ink-dim">
          * Assists are unavailable before 1987–88. Later figures combine recorded and curated coverage and may be
          incomplete. Career totals can include verified player records beyond the match sheets. Season detail below
          reflects available lineup, scorer, and assist coverage.
        </p>
      )}
      {player.record_source_url && (
        <p className="text-sm">
          <a
            href={player.record_source_url}
            target="_blank"
            rel="noreferrer"
            className="text-devil-bright hover:underline"
          >
            Source for career totals
          </a>
        </p>
      )}
      {seasons.length > 0 && (
        <section className="annual overflow-x-auto border-t-2 py-4">
          <h2 className="mb-3">Recorded seasons</h2>
          <table className="w-full text-left text-sm">
            <thead className="text-ink-faint">
              <tr>
                <th className="pb-2">Season</th>
                <th className="pb-2 text-right">Apps</th>
                <th className="pb-2 text-right">Goals</th>
                <th className="pb-2 text-right">Assists</th>
              </tr>
            </thead>
            <tbody>
              {seasons.map((season) => (
                <tr key={season.season} className="border-t border-line">
                  <td className="py-2">
                    <Link
                      href={`/matches?player=${encodeURIComponent(player.player_id)}&season=${season.season}`}
                      className="text-devil-bright hover:underline"
                    >
                      {season.season}
                    </Link>
                  </td>
                  <td className="stat-num text-right">{season.apps}</td>
                  <td className="stat-num text-right">{season.goals}</td>
                  <td className="stat-num text-right">{assistSeason(season) ? season.assists : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      <p className="text-xs text-ink-faint">
        Stable player ID: <span className="stat-num">{player.player_id}</span> ·{" "}
        <Link href="/data" className="text-devil-bright hover:underline">
          Download the complete dataset
        </Link>
      </p>
      <RecordNext kind="player" id={player.player_id} />
    </div>
  );
}

function OpponentRecordView({ data }: { data: OpponentRecord }) {
  const club = clubName(data.last) === "Newton Heath" ? "Newton Heath" : "United";
  const path = recordHref("opponent", data.id);
  return (
    <div className="annual-page">
      <header className="annual">
        <EditionLine path={path} title={`${club} v ${data.name}`}>
          {["Head to head", data.country].filter(Boolean).join(" · ")}
        </EditionLine>
        <div className="annual-copy">
          <h1>
            {club} v {data.name}
          </h1>
          <p className="annual-totals">
            {fmtNum(data.p)} {data.p === 1 ? "meeting" : "meetings"} · {data.w} won, {data.d} drawn, {data.l} lost
          </p>
          <p>
            {fmtDateLong(data.first)}
            {data.last !== data.first && ` – ${fmtDateLong(data.last)}`} · {data.gf} goals for, {data.ga} against
          </p>
        </div>
        <div className="annual-note">
          <Link href={path}>Full head-to-head →</Link>
          <Link href={`/matches?opponent=${encodeURIComponent(data.id)}`}>The Form Book →</Link>
        </div>
      </header>
      <RecordNext kind="opponent" id={data.id} />
      <p className="text-xs text-ink-faint">
        Stable opponent ID: <span className="stat-num">{data.id}</span> ·{" "}
        <Link href="/data" className="text-devil-bright hover:underline">
          Download the complete dataset
        </Link>
      </p>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <dl>
      <dt className="text-xs font-medium text-ink-dim">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-ink">{value}</dd>
    </dl>
  );
}
