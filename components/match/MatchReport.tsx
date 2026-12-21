import Link from "next/link";
import type { ReactNode } from "react";
import { opponentHref, playerHref } from "@/lib/recordHref";
import type { MatchRow, EventRow, LineupRow } from "@/lib/queries";
import { fmtDateLong, fmtNum, homeAwayLabel, stadiumLabel, clubName, resultLabel, resultTone } from "@/lib/format";
import { MatchFlow } from "@/components/MatchFlow";
import { FormationPitch, Bench, placeBand, type MatchMarks } from "@/components/FormationPitch";
import { EditionLine } from "@/components/Annual";
import { UntimedGoalsList } from "./UntimedGoalsList";
import { Pickable } from "./MatchCorrection";
import { MatchLineupPick } from "./MatchCorrectionPickables";
import { eventFieldPath, lineupFieldPath, lineupPlayerSelector, matchFieldPath } from "@/lib/matchCorrectionPaths";
import { matchContext } from "@/lib/matchContext";

export const wembleyFinal = "1968-05-29-benfica-n";
type MatchProps = { match: MatchRow; events: EventRow[] };
export function MatchHeading({
  match: m,
  events,
  path,
  seasonPath,
}: MatchProps & { path: string; seasonPath: string }) {
  const id = m.id;
  const club = clubName(m.date);
  const isFinal1968 = id === wembleyFinal;
  const meaning = matchContext(m, events);
  const tone = resultTone(m.outcome);
  const word = resultLabel(m.outcome);
  const matchMeaning = meaning && (
    <p className="paper-prose">
      {meaning.sentence} {meaning.coverageNote}{" "}
      {meaning.related && (
        <Link className="text-devil-bright" href={meaning.related.href}>
          {meaning.related.label} →
        </Link>
      )}
    </p>
  );
  return isFinal1968 ? (
    <WembleyReport
      match={m}
      date={fmtDateLong(m.date)}
      score={
        <Pickable fieldPath={matchFieldPath(id, "score")}>
          {m.gf}–{m.ga}
        </Pickable>
      }
      opponent={<Link href={opponentHref(m.opponent_id)}>Benfica</Link>}
    >
      {matchMeaning}
    </WembleyReport>
  ) : (
    <header className="annual annual-final">
      <EditionLine path={path} title={`${club} v ${m.opponent_name} — ${fmtDateLong(m.date)}`}>
        {m.competition_name} ·{" "}
        <Link className="whitespace-nowrap" href={seasonPath}>
          {m.season.replace("-", "–")}
        </Link>
      </EditionLine>
      <h1 className="annual-score">
        <span>{m.venue === "A" ? <Link href={opponentHref(m.opponent_id)}>{m.opponent_name}</Link> : club}</span>
        <strong className={tone}>
          <Pickable fieldPath={matchFieldPath(id, "score")}>
            {m.venue === "A" ? m.ga : m.gf}–{m.venue === "A" ? m.gf : m.ga}
          </Pickable>
        </strong>
        <span>{m.venue === "A" ? club : <Link href={opponentHref(m.opponent_id)}>{m.opponent_name}</Link>}</span>
      </h1>
      <div className="annual-dateline">
        <b className={tone}>{word}</b>
        {m.aet ? " after extra time" : ""}
        {m.pen_gf != null && m.pen_ga != null && ` · ${m.pen_gf}–${m.pen_ga} on penalties (${club} first)`}
        {" · "}
        <time dateTime={m.date}>{fmtDateLong(m.date)}</time> · {homeAwayLabel(m.venue)}
        {m.stadium_name && ` · ${stadiumLabel(m.stadium_name)}`}
        {m.attendance != null && ` · Attendance ${fmtNum(m.attendance)}`}
      </div>
      {matchMeaning}
    </header>
  );
}

export function MatchReport({
  match: m,
  events: rawEvents,
  lineup,
  previousMeetings,
  seasonPath,
  children,
}: MatchProps & { lineup: LineupRow[]; previousMeetings?: number; seasonPath: string; children?: ReactNode }) {
  const id = m.id;
  const club = clubName(m.date);
  // Some feeds put a shot description after an empty name.
  const events = rawEvents.map((e) =>
    e.player_display_name?.trim().startsWith(",") ? { ...e, player_display_name: null } : e,
  );
  const eventIndexBySeq = new Map(events.map((e, index) => [e.seq, index]));
  const eventPaths = (seq: number) => {
    const index = eventIndexBySeq.get(seq);
    if (index == null) return null;
    return {
      scorer: eventFieldPath(id, index, "player"),
      minute: eventFieldPath(id, index, "minute"),
    };
  };
  const goals = events.filter((e) => ["goal", "pen-goal", "own-goal-for"].includes(e.type));
  const opponentGoals = events.filter((e) => ["opp-goal", "own-goal-against"].includes(e.type));
  const cards = events.filter((e) => e.type === "card-yellow" || e.type === "card-red");
  const starters = lineup.filter((p) => p.player_side === "united" && p.started && !p.bench);
  const usedSubs = lineup.filter((p) => p.player_side === "united" && !p.started && !p.bench);
  const bench = lineup.filter((p) => p.player_side === "united" && p.bench);
  const allGoals = [...goals, ...opponentGoals];
  const completeTimeline =
    allGoals.length > 0 &&
    goals.length === m.gf &&
    opponentGoals.length === m.ga &&
    allGoals.every((g) => g.minute != null);
  // Pitch needs enough starters we can place — by recorded role, by shirt number
  // in the rigid 1–11 numbering era, or by career band. Players we still can't
  // place appear in a "position unknown" strip; we only fall back to the flat
  // list when too few can be placed for a shape to read.
  const matchYear = Number(m.date.slice(0, 4));
  const placeableStarters = starters.filter((p) => placeBand(p, matchYear) !== null).length;
  const canPitch = starters.length >= 7 && placeableStarters >= 7;

  // Per-player goals/bookings, drawn onto shirts on the pitch and bench. Goals
  // key off player id (own goals carry no United player id, so they drop out);
  // a second yellow promotes to red, the way a sending-off reads.
  const goalCount = new Map<string, number>();
  const assistCount = new Map<string, number>();
  for (const g of goals) {
    if (g.player_id) goalCount.set(g.player_id, (goalCount.get(g.player_id) ?? 0) + 1);
    if (g.assist_player_id && g.assist_side === "united") {
      assistCount.set(g.assist_player_id, (assistCount.get(g.assist_player_id) ?? 0) + 1);
    }
  }
  const cardByPlayer = new Map<string, "yellow" | "red">();
  for (const c of cards) {
    if (!c.player_id) continue;
    const cur = cardByPlayer.get(c.player_id);
    if (c.type === "card-red" || cur === "yellow") cardByPlayer.set(c.player_id, "red");
    else if (!cur) cardByPlayer.set(c.player_id, "yellow");
  }
  const marks: MatchMarks = { goals: goalCount, assists: assistCount, cards: cardByPlayer };
  const hasTeamsheet = starters.length + usedSubs.length + bench.length + cards.length > 0;
  const hasGoalsPanel = allGoals.length > 0;

  const lineupPaths = (playerId: string | null, providerId: string | null, displayName: string) => {
    const selector = lineupPlayerSelector(playerId, providerId, displayName);
    return {
      shirt: lineupFieldPath(id, selector, "shirt"),
      name: lineupFieldPath(id, selector, "playerName"),
    };
  };

  const goalsPanel = hasGoalsPanel ? (
    <div className="space-y-5">
      {completeTimeline && (
        <section className="space-y-2 lg:max-w-[47.5rem]">
          <MatchFlow unitedGoals={goals} opponentGoals={opponentGoals} aet={!!m.aet} eventPaths={eventPaths} />
          {!m.events_complete && (
            <p className="text-xs text-ink-dim">Goalscorer data for this match may be incomplete.</p>
          )}
        </section>
      )}
      {!completeTimeline && (
        <section className="max-w-3xl space-y-5 lg:max-w-[47.5rem]">
          {goals.length > 0 && (
            <div>
              <h2 className="display mb-2 text-xl">{club} goals</h2>
              <UntimedGoalsList goals={goals} side="united" />
            </div>
          )}
          {opponentGoals.length > 0 && (
            <div>
              <h2 className="display mb-2 text-xl">{m.opponent_name} goals</h2>
              <UntimedGoalsList goals={opponentGoals} side="opponent" />
            </div>
          )}
          <p className="text-xs text-ink-dim">{allGoals.some(goal=>goal.minute==null) && "Some goal times are unavailable. "}{!m.events_complete && "Scorer coverage may be incomplete."}</p>
        </section>
      )}
    </div>
  ) : null;

  const isFinal1968 = id === wembleyFinal;
  const firstEleven = starters.length > 0 && (
    <div>
      <h3 className="display mb-3 text-lg">
        {starters.length === 11 ? (club === "Newton Heath" ? "Newton Heath XI" : "United XI") : "Recorded starters"}
      </h3>
      <ul className="grid max-w-2xl gap-1.5 text-sm sm:grid-cols-2">
        {[...starters]
          .sort((a, b) => (a.shirt ?? 1000) - (b.shirt ?? 1000))
          .map((p) => {
            const paths = lineupPaths(p.player_id, p.provider_id, p.player_display_name);
            return (
              <MatchLineupPick
                key={p.player_id ?? `${p.provider_id}-${p.player_display_name}`}
                shirtPath={paths.shirt}
                namePath={paths.name}
                shirt={p.shirt ?? ""}
                name={p.player_display_name}
                playerHref={p.player_id ? playerHref(p.player_id) : undefined}
                meta={p.role ? <span className="text-xs text-ink-faint">{p.role}</span> : undefined}
              />
            );
          })}
      </ul>
    </div>
  );

  const teamsheetPanel = hasTeamsheet ? (
    <aside className="annual-team space-y-5">
      {firstEleven}
      {canPitch && (
        <details>
          <summary>View formation</summary>
          <FormationPitch starters={starters} decade={m.date.slice(0, 4)} marks={marks} />
          {(usedSubs.length > 0 || bench.length > 0) && (
            <Bench used={usedSubs} unused={bench} decade={m.date.slice(0, 4)} marks={marks} />
          )}
        </details>
      )}
      {usedSubs.length > 0 && (
        <div className="bench-list">
          <h3 className="display mb-3 text-lg">Used substitutes</h3>
          <ul className="grid max-w-2xl gap-1.5 text-sm sm:grid-cols-2">
            {usedSubs.map((p) => {
              const paths = lineupPaths(p.player_id, p.provider_id, p.player_display_name);
              return (
                <MatchLineupPick
                  key={p.player_id ?? `${p.provider_id}-${p.player_display_name}`}
                  shirtPath={paths.shirt}
                  namePath={paths.name}
                  shirt={p.shirt ?? ""}
                  name={p.player_display_name}
                  playerHref={p.player_id ? playerHref(p.player_id) : undefined}
                  meta={<span className="text-xs text-ink-faint">on {p.sub_on != null ? `${p.sub_on}'` : "—"}</span>}
                />
              );
            })}
          </ul>
        </div>
      )}
      {bench.length > 0 && (
        <div className="bench-list">
          <h3 className="display mb-3 text-lg">Bench</h3>
          <ul className="grid max-w-2xl gap-1.5 text-sm sm:grid-cols-2">
            {bench.map((p) => {
              const paths = lineupPaths(p.player_id, p.provider_id, p.player_display_name);
              return (
                <MatchLineupPick
                  key={p.player_id ?? `${p.provider_id}-${p.player_display_name}`}
                  shirtPath={paths.shirt}
                  namePath={paths.name}
                  shirt={p.shirt ?? ""}
                  name={p.player_display_name}
                  playerHref={p.player_id ? playerHref(p.player_id) : undefined}
                  meta={<span className="text-xs text-ink-faint">unused</span>}
                />
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-ink-dim">
            Players listed on the bench only count as appearances if they came on.
          </p>
        </div>
      )}
      {cards.length > 0 && (
        <div>
          <h3 className="display mb-3 text-lg">Cards</h3>
          <ul className="grid max-w-2xl gap-1.5 text-sm sm:grid-cols-2">
            {cards.map((e) => (
              <li key={e.seq} className="flex items-center gap-2 rounded border border-line bg-panel px-3 py-1.5">
                <span className={`stat-num w-10 ${e.type === "card-red" ? "text-loss" : "text-gold"}`}>
                  {e.minute != null ? `${e.minute}'` : ""}
                </span>
                <span className="flex-1 font-medium">{e.player_display_name ?? "Player"}</span>
                <span className="text-xs text-ink-faint">{e.player_side === "united" ? club : m.opponent_name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  ) : null;

  const missingScorers =
    goals.length < m.gf || opponentGoals.length < m.ga || allGoals.some((g) => !g.player_display_name);
  const missingTeam = starters.length < 11;
  const last = completeTimeline
    ? [...allGoals].sort((a, b) => b.minute! - a.minute! || (b.added_time ?? 0) - (a.added_time ?? 0))[0]
    : null;
  const unambiguous =
    last &&
    allGoals.filter((g) => g.minute === last.minute && (g.added_time ?? 0) === (last.added_time ?? 0)).length === 1;
  const finalGoal =
    unambiguous &&
    last.player_id &&
    last.player_display_name &&
    ["goal", "pen-goal"].includes(last.type) &&
    Math.abs(m.gf - m.ga) <= 1 &&
    m.gf >= m.ga
      ? last
      : null;
  return (
    <div className="annual-body">
      <div className={`annual-match ${!goalsPanel || !teamsheetPanel ? "annual-match-short" : ""}`}>
        {isFinal1968 ? (
          <ExtraTime />
        ) : (
          <article className="annual annual-copy">
            <h2>{m.round || m.competition_name}</h2>
            {finalGoal?.player_id && (
              <p>
                <Link href={playerHref(finalGoal.player_id)}>{finalGoal.player_display_name}</Link> scored the{" "}
                {m.gf === m.ga ? "equaliser" : "winner"} for {club} at {finalGoal.minute}
                {finalGoal.added_time ? `+${finalGoal.added_time}` : ""}′.
              </p>
            )}
            {m.ht_gf != null && m.ht_ga != null && (
              <p>
                Half-time · {m.venue === "A" ? m.ht_ga : m.ht_gf}–{m.venue === "A" ? m.ht_gf : m.ht_ga}
              </p>
            )}
            {m.manager_name && m.manager_id && (
              <p>
                Manager · <Link href={`/manager/${m.manager_id}`}>{m.manager_name}</Link>
              </p>
            )}
            <p>
              {previousMeetings == null
                ? "Head-to-head with "
                : previousMeetings === 0
                  ? "First recorded meeting with "
                  : `${fmtNum(previousMeetings)} previous ${previousMeetings === 1 ? "meeting" : "meetings"} with `}
              <Link href={opponentHref(m.opponent_id)}>{m.opponent_name}</Link>.
            </p>
            {(missingTeam || missingScorers) && (
              <p className="annual-coverage">
                {missingScorers && (hasGoalsPanel ? "Some scorers are missing. " : "No scorers are recorded. ")}
                {missingTeam &&
                  (starters.length ? "The starting line-up is incomplete." : "No starting line-up is recorded.")}
              </p>
            )}
            <Link className="annual-more" href={seasonPath}>
              The {m.season.replace("-", "–")} season →
            </Link>
          </article>
        )}
        {goalsPanel}
        {teamsheetPanel}
      </div>
      {children}
    </div>
  );
}
function WembleyReport({
  match,
  score,
  opponent,
  date,
  children,
}: {
  match: MatchRow;
  score: ReactNode;
  opponent: ReactNode;
  date: string;
  children: ReactNode;
}) {
  return (
    <header className="annual annual-final">
      <EditionLine path={`/match/${match.id}`} title={`Manchester United v Benfica — ${date}`}>
        European Cup final · <Link href={`/seasons/${match.season}`}>1967–68</Link>
      </EditionLine>
      <h1>United are champions of Europe</h1>
      <div className="annual-score">
        <span>Manchester United</span>
        <strong>{score}</strong>
        <span>{opponent}</span>
      </div>
      <div className="annual-dateline">
        Wembley · <time dateTime={match.date}>{date}</time> · After extra time
        {match.attendance && ` · Attendance ${fmtNum(match.attendance)}`}
      </div>
      {children}
    </header>
  );
}

function ExtraTime() {
  return (
    <article className="annual annual-copy">
      <h2>Three goals in seven minutes</h2>
      <p>
        Bobby Charlton had given United the lead eight minutes into the second half. With eleven minutes left, Jaime
        Graça brought Benfica level. After ninety minutes it was still 1–1.
      </p>
      <p>
        Two minutes into extra time, <Link href={playerHref("george-best")}>George Best</Link> put United back in front.
        A minute later <Link href={playerHref("brian-kidd")}>Brian Kidd</Link> made it three. By the 99th minute{" "}
        <Link href={playerHref("bobby-charlton")}>Charlton</Link> had scored again.
      </p>
      <Link className="annual-more" href={"/seasons/1967-68"}>
        The 1967–68 season →
      </Link>
    </article>
  );
}
