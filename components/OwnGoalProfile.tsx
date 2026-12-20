import { matchHref } from "@/lib/publishedHref";
import Link from "next/link";
import { ownGoalForEvents, ownGoalScorers, ownGoalSummary, playersIndex } from "@/lib/queries";
import { EditionLine } from "@/components/Annual";
import { DetailBreadcrumb } from "@/components/DetailBreadcrumb";

import { PlayerPortrait } from "@/components/PlayerPortrait";
import { fmtDate, fmtNum, scoreline, venuePrefix } from "@/lib/format";

/**
 * The synthetic "Own Goal" scorer's profile. Stands in for a player page at
 * /player/own-goal: instead of a career, it shows how the 200-odd own goals
 * gifted to United break down by the opposition players who scored them — the
 * per-event detail behind the aggregate that ranks among United's top scorers.
 */
export function OwnGoalProfile() {
  const summary = ownGoalSummary();
  const scorers = ownGoalScorers();
  const events = ownGoalForEvents();
  const rank = playersIndex().findIndex((p) => p.player_id === "own-goal") + 1;
  const repeat = scorers.filter((s) => s.n > 1);
  const portraitByScorer = new Map(
    scorers.map(
      (s) =>
        [
          s.name,
          {
            src: s.thumb_url ?? s.image_url,
            pageUrl: s.page_url,
            license: s.license,
          },
        ] as const,
    ),
  );

  return (
    <div className="annual-page">
      <DetailBreadcrumb segments={[{ label: "Players", href: "/players" }, { label: "Own Goal" }]} />

      <header className="annual">
        <EditionLine path="/player/own-goal" title="Own goals for Manchester United">
          Scoring record · {summary.first.slice(0, 4)}–{summary.last.slice(0, 4)}
        </EditionLine>
        <div className="annual-copy max-w-3xl py-5">
          <h1>Own goals</h1>
          <p>
            The archive counts {fmtNum(summary.total)} goals scored by opponents into their own net for United. Together
            they rank {rank ? `No. ${rank}` : "among the leaders"} in the scoring register.
          </p>
          <p>
            {fmtNum(summary.scorers)} opposition players are named.
            {summary.unknown > 0 && ` A further ${fmtNum(summary.unknown)} own goals have no recorded scorer.`}
          </p>
        </div>
      </header>

      {repeat.length > 0 && (
        <section className="space-y-3">
          <h2 className="display text-xl">Done it more than once</h2>
          <p className="max-w-2xl text-sm text-ink-dim">
            The handful of players who have put through their own net against United on more than one occasion.
          </p>
          <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-panel text-sm">
            {repeat.map((s) => (
              <li key={s.name} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span className="flex min-w-0 items-center gap-2.5">
                  {portraitByScorer.get(s.name)?.src && (
                    <PlayerPortrait name={s.name} src={portraitByScorer.get(s.name)?.src} size="xs" />
                  )}
                  <span className="min-w-0">
                    <span className="font-medium">{s.name}</span>
                    <Link
                      href={`/opponent/${s.recent_opponent_id}`}
                      className="ml-2 text-ink-faint hover:text-devil-bright focus-ring"
                    >
                      {s.recent_opponent}
                    </Link>
                  </span>
                </span>
                <span className="stat-num shrink-0 text-ink-faint">
                  <span className="text-devil-bright">{fmtNum(s.n)}</span> · last{" "}
                  <Link href={matchHref(s.recent_match_id)} className="hover:text-devil-bright focus-ring">
                    {s.last.slice(0, 4)}
                  </Link>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="display text-xl">Every own goal for United</h2>
          <span className="stat-num text-xs text-ink-faint">{fmtNum(events.length)} goals, newest first</span>
        </div>
        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-pitch/35">
          {events.map((e, i) => {
            const portrait = e.scorer ? portraitByScorer.get(e.scorer) : null;
            return (
              <li key={`${e.match_id}-${i}`}>
                <Link
                  href={matchHref(e.match_id)}
                  className="group block px-3 py-2.5 transition-colors hover:bg-panel focus-ring sm:px-4"
                >
                  <span className="flex flex-col gap-2 sm:grid sm:grid-cols-[auto_auto_1fr_auto] sm:items-center sm:gap-3">
                    <span className="flex items-center gap-3 sm:contents">
                      <span className="stat-num w-20 shrink-0 text-xs text-ink-dim">{fmtDate(e.date)}</span>
                      {portrait?.src && <PlayerPortrait name={e.scorer ?? "Unknown"} src={portrait?.src} size="xs" />}
                    </span>
                    <span className="min-w-0 sm:col-start-3">
                      <span className="block text-sm leading-snug">
                        <span className="font-medium transition-colors group-hover:text-devil-bright">
                          {e.scorer ?? "Unknown"}
                        </span>
                        <span className="text-ink-dim">
                          {" "}
                          · {venuePrefix(e.venue)} {e.opponent_name}
                        </span>
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 sm:justify-end">
                      {e.minute != null && <span className="stat-num text-xs text-ink-faint">{e.minute}&prime;</span>}
                      <span className="stat-num rounded bg-panel-2 px-2 py-1 text-xs font-semibold">
                        {scoreline(e.gf, e.ga)}
                      </span>
                    </span>
                  </span>
                </Link>
                {portrait?.pageUrl && (
                  <a
                    href={portrait.pageUrl}
                    className="ml-3 mt-0.5 hidden max-w-xs text-[11px] leading-4 text-ink-dim hover:text-devil-bright focus-ring sm:ml-[calc(5rem+0.75rem)] sm:block sm:px-4"
                  >
                    Wikimedia Commons{portrait.license ? ` · ${portrait.license}` : ""}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <p className="text-sm">
        <Link href="/players" className="text-devil-bright hover:underline focus-ring">
          ← All players
        </Link>
      </p>
    </div>
  );
}
