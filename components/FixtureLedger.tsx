import { fmtDate, fmtNum, scoreNote } from "@/lib/format";
import type { MatchRow, MatchEventBadge } from "@/lib/queries";
import { Fragment } from "react";

export function FixtureLedger({
  rows,
  compact = false,
  badges,
  hrefForMatch,
  chronological = false,
}: {
  rows: MatchRow[];
  compact?: boolean;
  badges?: Record<string, MatchEventBadge>;
  hrefForMatch: (id: string) => string;
  chronological?: boolean;
}) {
  const groupSeasons = chronological && rows.some((row, i) => row.season === rows[i - 1]?.season);
  return (
    <div className={compact ? "ledger-compact" : "fixture-ledger"}>
      {!compact && (
        <div className="book-row fb-keys">
          <span>Date</span>
          <span>Opposition</span>
          <span title="Venue">V</span>
          <span>Score</span>
          <span title="Result">R</span>
          <span>Crowd</span>
        </div>
      )}
      {rows.map((m, i) => {
        const note = scoreNote(m.pen_gf != null ? [m.pen_gf, m.pen_ga] : null, !!m.aet);
        const badge = badges?.[m.id];
        return (
          <Fragment key={m.id}>
            {groupSeasons && rows[i - 1]?.season !== m.season && (
              <div className="fb-season">
                <a href={`/seasons/${m.season}`}>
                  {m.season.replace("-", "–")} <span>Season review →</span>
                </a>
              </div>
            )}
            <a href={hrefForMatch(m.id)} className="book-row match-list-item">
              <time dateTime={m.date}>{fmtDate(m.date)}</time>
              <div>
                <b>{m.opponent_name}</b>
                <small>
                  {m.competition_name}
                  {m.competition_type !== "league" && m.round ? ` · ${m.round}` : ""}
                </small>
                {badge && (
                  <small>
                    {badge.count} {badge.noun}
                    {badge.count !== 1 ? "s" : ""} · {badge.minutes.join(", ")}
                  </small>
                )}
              </div>
              <span>{m.venue}</span>
              <strong>
                {m.gf}–{m.ga}
                {note && <small>{note}</small>}
              </strong>
              <span className={`fb-stamp ${m.result}`}>{m.result}</span>
              <span>{compact ? "↗" : m.attendance ? fmtNum(m.attendance) : "—"}</span>
            </a>
          </Fragment>
        );
      })}
    </div>
  );
}
