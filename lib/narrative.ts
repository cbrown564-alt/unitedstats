import { getDb } from "./db";
import { CUP_WON_PREDICATE } from "./queries";

/**
 * Auto-written season and era briefs, generated deterministically from the
 * match record. The voice is a curious guide, not a pundit: every sentence
 * states a checkable fact from the data, scorer claims carry their coverage,
 * and nothing is written that the fixture record cannot back.
 */

interface LeagueLine {
  season: string;
  competition_name: string;
  position: number | null;
  league_size: number | null;
}

function leagueLine(season: string): LeagueLine | undefined {
  return getDb()
    .prepare(
      `SELECT ss.season, c.name competition_name, ss.position, ss.league_size
       FROM season_summaries ss JOIN competitions c ON c.id = ss.competition_id
       WHERE ss.season = ? AND c.type = 'league'`,
    )
    .get(season) as LeagueLine | undefined;
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
}

function titleCountThrough(season: string): number {
  return (
    getDb()
      .prepare(
        `SELECT COUNT(*) n FROM season_summaries ss
         JOIN competitions c ON c.id = ss.competition_id
         WHERE c.id IN ('first-division', 'premier-league') AND ss.position = 1 AND ss.season <= ?`,
      )
      .get(season) as { n: number }
  ).n;
}

/** Deciding fixtures, including recognised exceptions such as shared honours. */
export function seasonCupAwards(season: string): Set<string> {
  const rows = getDb()
    .prepare(
      `SELECT m.id FROM matches m JOIN competitions c ON c.id=m.competition_id
     WHERE m.season=? AND ${CUP_WON_PREDICATE}`,
    )
    .all(season) as { id: string }[];
  return new Set(rows.map((row) => row.id));
}

/**
 * A short data-derived brief for a season: league outcome with context,
 * home and away form, and the recorded top scorer with coverage.
 */
export function seasonNarrative(season: string, includeFinish = true) {
  const db = getDb();
  const sentences: string[] = [];

  const league = leagueLine(season);
  if (league?.position) {
    const seasons = (
      db.prepare("SELECT DISTINCT season FROM matches ORDER BY season").all() as { season: string }[]
    ).map((r) => r.season);
    const prev = seasons[seasons.indexOf(season) - 1];
    const prevLeague = prev ? leagueLine(prev) : undefined;
    if (league.position === 1 && ["First Division", "Premier League"].includes(league.competition_name)) {
      const nth = titleCountThrough(season);
      sentences.push(`The ${league.competition_name} was the club’s ${ordinal(nth)} top-flight title.`);
    } else {
      let move = "";
      if (
        prevLeague?.position &&
        prevLeague.competition_name === league.competition_name &&
        Number(prev.slice(0, 4)) + 1 === Number(season.slice(0, 4))
      ) {
        if (prevLeague.position > league.position) move = `, up from ${ordinal(prevLeague.position)} the year before`;
        else if (prevLeague.position < league.position)
          move = `, down from ${ordinal(prevLeague.position)} the year before`;
      }
      if (!includeFinish) {
        if (move && prevLeague?.position)
          sentences.push(`The previous season’s finish was ${ordinal(prevLeague.position)}.`);
      } else
        sentences.push(
          `${ordinal(league.position)}${league.league_size ? ` of ${league.league_size}` : ""} in the ${league.competition_name}${move}.`,
        );
    }
  }

  const venues = db
    .prepare(
      `SELECT venue, COUNT(*) p, SUM(result='W') w FROM matches
       WHERE season = ? AND venue IN ('H','A') GROUP BY venue`,
    )
    .all(season) as { venue: "H" | "A"; p: number; w: number }[];
  const home = venues.find((v) => v.venue === "H");
  const away = venues.find((v) => v.venue === "A");
  if (home && away && home.p >= 10 && away.p >= 10) {
    const hPct = (100 * home.w) / home.p;
    const aPct = (100 * away.w) / away.p;
    if (hPct - aPct >= 30) {
      sentences.push(
        `Across all competitions, the side won ${home.w} of ${home.p} at home and ${away.w} of ${away.p} away.`,
      );
    } else if (aPct >= hPct) {
      sentences.push(`The side won ${away.w} of ${away.p} away games and ${home.w} of ${home.p} at home.`);
    }
  }

  const goals = db.prepare("SELECT SUM(gf) gf FROM matches WHERE season = ?").get(season) as { gf: number };
  const topScorer = db
    .prepare(
      `SELECT p.id, p.name, COUNT(*) goals FROM match_events e
       JOIN matches m ON m.id = e.match_id JOIN players p ON p.id = e.player_id
       WHERE m.season = ? AND e.type IN ('goal','pen-goal')
       GROUP BY e.player_id ORDER BY goals DESC, p.name LIMIT 1`,
    )
    .get(season) as { id: string; name: string; goals: number } | undefined;
  const recorded = db
    .prepare(
      `SELECT COUNT(*) n FROM match_events e JOIN matches m ON m.id = e.match_id
       WHERE m.season = ? AND e.type IN ('goal','pen-goal','own-goal-for')`,
    )
    .get(season) as { n: number };
  const scorer =
    topScorer && goals.gf > 0 && recorded.n / goals.gf >= 0.6 && topScorer.goals >= 5
      ? { ...topScorer, recorded: recorded.n, total: goals.gf }
      : null;
  return { sentences, scorer };
}

export interface DecadeBrief {
  decade: string;
  seasons: number;
  matches: number;
  winPct: number;
  titles: number;
  cupsWon: number;
  bestPosition: number | null;
  worstPosition: number | null;
}

/** Aggregate brief per decade for the seasons index. */
export function decadeBriefs(): Map<string, DecadeBrief> {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT substr(season,1,3) || '0s' decade,
              COUNT(DISTINCT season) seasons, COUNT(*) matches,
              ROUND(100.0 * SUM(result='W') / COUNT(*), 1) winPct
       FROM matches GROUP BY 1`,
    )
    .all() as { decade: string; seasons: number; matches: number; winPct: number }[];
  const positions = db
    .prepare(
      `SELECT substr(ss.season,1,3) || '0s' decade,
              SUM(ss.position = 1) titles,
              MIN(ss.position) bestPosition, MAX(ss.position) worstPosition
       FROM season_summaries ss JOIN competitions c ON c.id = ss.competition_id
       WHERE c.type = 'league' AND ss.position IS NOT NULL GROUP BY 1`,
    )
    .all() as { decade: string; titles: number; bestPosition: number; worstPosition: number }[];
  const cups = db
    .prepare(
      `SELECT substr(m.season,1,3) || '0s' decade, COUNT(*) cupsWon
       FROM matches m JOIN competitions c ON c.id = m.competition_id
       WHERE ${CUP_WON_PREDICATE}
       GROUP BY 1`,
    )
    .all() as { decade: string; cupsWon: number }[];
  const posMap = new Map(positions.map((p) => [p.decade, p]));
  const cupMap = new Map(cups.map((c) => [c.decade, c.cupsWon]));
  return new Map(
    rows.map((r) => [
      r.decade,
      {
        ...r,
        titles: posMap.get(r.decade)?.titles ?? 0,
        cupsWon: cupMap.get(r.decade) ?? 0,
        bestPosition: posMap.get(r.decade)?.bestPosition ?? null,
        worstPosition: posMap.get(r.decade)?.worstPosition ?? null,
      },
    ]),
  );
}
