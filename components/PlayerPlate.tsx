import { AnnualPortrait } from "./AnnualPortrait";
import Link from "next/link";
import { EditionLine } from "@/components/Annual";
import { fmtDate, fmtNum, playerCareerSpan } from "@/lib/format";
import { matchHref, seasonHref } from "@/lib/publishedHref";
import type { MatchRow, PlayerTotals } from "@/lib/queries";

export function PlayerPlate({
  player: p,
  debut,
  latest,
  haul,
  firstGoal,
  peak,
  defence,
  rank,
  correction,
}: {
  player: PlayerTotals;
  debut: MatchRow | null;
  latest: MatchRow | null;
  haul?: MatchRow & { goals: number };
  firstGoal?: MatchRow;
  peak: { season: string; goals: number; apps: number } | null;
  defence: { starts: number; cleanSheets: number } | null;
  rank?: number;
  correction: string;
}) {
  const id = p.player_id;
  const matches = [
    { label: "First recorded appearance", match: debut },
    { label: "Earliest recorded goal", match: firstGoal },
    { label: haul && `${haul.goals} goals in one match`, match: haul },
    { label: "Latest recorded appearance", match: latest },
  ].filter((entry, i, list) => entry.match && list.findIndex((other) => other.match?.id === entry.match?.id) === i);
  const showGoals = p.record_goals != null || p.recorded_goals > 0;
  const showApps = p.record_apps != null || p.lineup_apps > 0;
  const years = playerCareerSpan(p);
  return (
    <header className="annual">
      <EditionLine path={`/player/${id}`} title={`${p.name} — Manchester United record`}>
        {["Player profile", p.position_label].filter(Boolean).join(" · ")}
        {years && <> · <span className="archive-date">{years}</span></>}
      </EditionLine>
      <div className="annual-profile">
        <AnnualPortrait kind="player" id={id} name={p.name} />
        <div className="annual-copy">
          <h1>{p.name}</h1>
          {(showApps || showGoals) && (
            <p className="annual-totals">
              {showApps && (
                <>
                  {fmtNum(p.apps)} {p.record_apps == null ? "recorded " : ""}
                  {p.apps === 1 ? "appearance" : "appearances"}
                </>
              )}
              {showGoals && (
                <>
                  {showApps && <span> · </span>}
                  <b>
                    {fmtNum(p.goals)} {p.record_goals == null ? "recorded " : ""}
                    {p.goals === 1 ? "goal" : "goals"}
                  </b>
                </>
              )}
            </p>
          )}
          {debut && (
            <p>
              {debut.id === latest?.id
                ? "The only appearance on file came against "
                : "The first recorded appearance came against "}
              <Link href={matchHref(debut.id)}>{debut.opponent_name}</Link> on {fmtDate(debut.date)} in{" "}
              <Link href={seasonHref(debut.season)}>{debut.season.replace("-", "–")}</Link>.
            </p>
          )}
          {defence && defence.starts > 0 ? (
            <p>
              {fmtNum(defence.cleanSheets)} clean {defence.cleanSheets === 1 ? "sheet" : "sheets"} in{" "}
              {fmtNum(defence.starts)} recorded {defence.starts === 1 ? "start" : "starts"}.
            </p>
          ) : (
            peak &&
            peak.apps > 0 &&
            peak.goals > 0 &&
            p.lineup_apps > 1 && (
              <p>
                Highest recorded season tally ·{" "}
                <Link href={seasonHref(peak.season)}>{peak.season.replace("-", "–")}</Link>, {peak.goals}{" "}
                {peak.goals === 1 ? "goal" : "goals"} in {peak.apps} {peak.apps === 1 ? "appearance" : "appearances"}.
              </p>
            )
          )}
          {!debut && (
            <p>
              No match line-ups are linked to {p.name} in the archive.
              {p.record_source_url && (
                <>
                  {" "}
                  <a className="whitespace-nowrap" href={p.record_source_url}>Career record →</a>
                </>
              )}
            </p>
          )}
        </div>
        {(matches.length > 1 || (!debut && matches.length > 0)) && (
          <aside className="annual-dates">
            <h2>Match register</h2>
            {matches.map(
              ({ match, label }) =>
                match && (
                  <Link key={match.id} href={matchHref(match.id)}>
                    <small>{label}</small>
                    {match.opponent_name} <time dateTime={match.date}>{fmtDate(match.date)}</time>
                  </Link>
                ),
            )}
          </aside>
        )}
      </div>
      <div className="annual-note">
        <div>
          {p.lineup_apps > 0 && (
            <Link href={`/matches?player=${id}`}>
              {fmtNum(p.lineup_apps)} {p.lineup_apps === 1 ? "appearance" : "appearances"} in recorded line-ups
            </Link>
          )}
          {p.recorded_goals > 0 && (
            <Link href={`/matches?scorer=${id}`}>
              {fmtNum(p.recorded_goals)} recorded {p.recorded_goals === 1 ? "goal" : "goals"}
            </Link>
          )}
          {p.primary_shirt != null && <span>Most worn · No. {p.primary_shirt}</span>}
          {rank && rank <= 10 && p.goals > 0 && <span>No. {rank} for United goals</span>}
        </div>
        <Link href={correction}>Suggest a correction</Link>
      </div>
    </header>
  );
}
