import Link from "next/link";
import { matchHref } from "@/lib/publishedHref";
import { fmtDate, scoreline, scoreNote, venuePrefix } from "@/lib/format";
import { opponentNames } from "@/lib/clubNames";
import { ResultSpine } from "./charts/ResultSpine";
import type { SequenceMatch, NotableMatch } from "@/lib/trails";

const SCORE_TONE: Record<string, string> = {
  W: "text-win",
  L: "text-loss",
  D: "text-draw",
};

export function NotableMatches({
  matches,
  sequence,
  subject,
}: {
  matches: NotableMatch[];
  sequence: SequenceMatch[];
  subject: string;
}) {
  if (!matches.length && sequence.length < 20) return null;
  return (
    <details className="paper-disclosure">
      <summary>{sequence.length >= 20 ? "Notable matches and form" : "Notable matches"}</summary>
      <div className="mb-4 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((m) => {
          const opp = opponentNames("", m.opponent_name);
          const note = scoreNote(m.pen_gf != null ? [m.pen_gf, m.pen_ga] : null, !!m.aet);
          return (
            <Link key={m.id} href={matchHref(m.id)} prefetch={false} className="group block border-t border-line py-3">
              <p className="text-[11px] uppercase tracking-[0.14em] text-ink-faint">{m.reason}</p>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className={`stat-num text-2xl font-semibold ${SCORE_TONE[m.result] ?? "text-ink"}`}>
                  {scoreline(m.gf, m.ga, m.pen_gf != null ? [m.pen_gf, m.pen_ga] : null, false)}
                </span>
                <span
                  className="min-w-0 text-sm font-medium text-ink-dim group-hover:text-devil-bright sm:truncate"
                  title={m.opponent_name}
                >
                  <span className="text-ink-faint">{venuePrefix(m.venue)}</span>{" "}
                  <span className="sm:hidden">{opp.short}</span>
                  <span className="hidden sm:inline">{m.opponent_name}</span>
                </span>
                {note ? <span className="text-xs text-ink-dim">{note}</span> : null}
              </div>
              <p className="stat-num mt-0.5 break-words line-clamp-2 text-xs text-ink-faint sm:line-clamp-1 sm:truncate">
                {fmtDate(m.date)} · {m.competition_name}
              </p>
            </Link>
          );
        })}
      </div>
      {sequence.length >= 20 && (
        <>
          <ResultSpine
            matches={sequence}
            subject={subject}
            markers={matches.map((m) => ({ id: m.id, label: m.reason }))}
            markerGlyph={<span className="text-ink">◆</span>}
          />
          <p className="mt-2 text-sm text-ink-dim">
            Wins above the line, defeats below. Bar height shows the goal margin.
          </p>
        </>
      )}
    </details>
  );
}
