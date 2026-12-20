import { getDb } from "./db";

// Each rule produces one candidate per fixture. Keep the full ranked list for
// editors and publish only examples with an inspectable score and stable ID.
const scorers = `SELECT e.match_id, e.player_id, p.name, COUNT(*) goals
  FROM match_events e JOIN players p ON p.id=e.player_id
  WHERE e.type IN ('goal','pen-goal') GROUP BY e.match_id, e.player_id`;
const appearances = `SELECT l.match_id, l.player_id, p.name,
  ROW_NUMBER() OVER (PARTITION BY l.player_id ORDER BY m.date, m.id) appearance,
  COUNT(*) OVER (PARTITION BY l.player_id) apps
  FROM match_lineups l JOIN players p ON p.id=l.player_id JOIN matches m ON m.id=l.match_id
  WHERE l.player_side='united' AND l.bench=0`;
const results = `SELECT m.*, LAG(m.gf) OVER w prev_for, LAG(m.ga) OVER w prev_against,
  LAG(m.opponent_name) OVER w prev_name, LAG(m.date) OVER w prev_date, LAG(m.id) OVER w previous
  FROM matches m WINDOW w AS (ORDER BY m.date, m.id)`;

const rules = [
  {
    slug: "in-vain", title: "Two goals, no points",
    question: "Who scored twice or more and still lost a league game?",
    method: "League defeats ranked by the most goals credited to one United player. Own goals excluded.",
    sql: `WITH s AS (${scorers}) SELECT m.id, s.name || ' scored ' || s.goals detail, s.goals weight
      FROM matches m JOIN s ON s.match_id=m.id JOIN competitions c ON c.id=m.competition_id
      WHERE c.type='league' AND m.gf<m.ga AND s.goals>=2`,
  },
  {
    slug: "farewell", title: "One last goal",
    question: "Which long-serving players scored on their last recorded appearance?",
    method: "At least 100 recorded appearances, last seen before 2020. Ordered by appearances. A final appearance need not mean retirement.",
    sql: `WITH a AS (${appearances}), s AS (${scorers})
      SELECT m.id, a.name || ' · appearance ' || a.apps detail, a.apps weight FROM a
      JOIN matches m ON m.id=a.match_id JOIN s ON s.match_id=m.id AND s.player_id=a.player_id
      WHERE a.apps>=100 AND a.appearance=a.apps AND m.date<'2020-01-01'`,
  },
  {
    slug: "early", title: "Before they became regulars",
    question: "Who hit a hat-trick inside their first twenty recorded appearances?",
    method: "Three or more goals in one game. Earliest recorded appearance first. Early team sheets can be incomplete.",
    sql: `WITH a AS (${appearances}), s AS (${scorers})
      SELECT a.match_id id, a.name || ' · ' || s.goals || ' goals on appearance ' || a.appearance detail,
      21-a.appearance weight FROM a JOIN s ON s.match_id=a.match_id AND s.player_id=a.player_id
      WHERE a.appearance<=20 AND s.goals>=3`,
  },
  {
    slug: "away", title: "A long wait away",
    question: "Where did an away league win end a long wait for another?",
    method: "Consecutive away league wins against the same opponent, separated by at least five winless away league meetings. Grounds can change.",
    sql: `WITH visits AS (SELECT m.*,ROW_NUMBER() OVER(PARTITION BY m.opponent_id ORDER BY m.date,m.id) n
      FROM matches m JOIN competitions c ON c.id=m.competition_id WHERE m.venue='A' AND c.type='league'),
      wins AS (SELECT id,n-LAG(n) OVER w-1 gap,LAG(id) OVER w previous FROM visits WHERE gf>ga WINDOW w AS (PARTITION BY opponent_id ORDER BY n))
      SELECT id, gap || ' winless visits between victories' detail, gap weight,previous FROM wins WHERE gap>=5`,
  },
  {
    slug: "pairs", title: "Two on the scoresheet",
    question: "When did two United players score at least twice each?",
    method: "Ranked by their combined goals in one match. This does not establish how many minutes they shared on the pitch.",
    sql: `WITH s AS (${scorers}) SELECT a.match_id id,a.name || ' (' || a.goals || ') and ' || b.name || ' (' || b.goals || ')' detail,
      a.goals+b.goals weight FROM s a JOIN s b ON a.match_id=b.match_id AND a.player_id<b.player_id WHERE a.goals>=2 AND b.goals>=2`,
  },
  {
    slug: "equaliser", title: "Before the winner",
    question: "Who equalised before another United player scored the winner in added time?",
    method: "One-goal wins with two named United goals after 85 minutes. Both must come after the last opposing goal, with a strictly later winner at 90+. Extra time excluded.",
    sql: `WITH goals AS (SELECT e.match_id id,p.name,e.minute*100+coalesce(e.added_time,0) stamp,e.type FROM match_events e
      LEFT JOIN players p ON p.id=e.player_id WHERE e.type IN ('goal','pen-goal','own-goal-for','opp-goal','own-goal-against')),
      ranked AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY id ORDER BY stamp DESC) n FROM goals)
      SELECT m.id,b.name || ' equalised before ' || a.name detail, a.stamp weight FROM matches m
      JOIN ranked a ON a.id=m.id AND a.n=1 JOIN ranked b ON b.id=m.id AND b.n=2
      WHERE m.gf=m.ga+1 AND m.aet=0 AND a.stamp>9000 AND b.stamp>=8600 AND a.stamp>b.stamp
      AND a.type IN ('goal','pen-goal') AND b.type IN ('goal','pen-goal') AND a.name<>b.name
      AND (SELECT COUNT(stamp) FROM goals WHERE id=m.id)=m.gf+m.ga
      AND (SELECT COUNT(*) FROM goals WHERE id=m.id AND stamp>=b.stamp)=2
      AND (SELECT COUNT(*) FROM goals WHERE id=m.id)=m.gf+m.ga
      AND (SELECT COUNT(*) FROM goals WHERE id=m.id AND type IN ('opp-goal','own-goal-against'))=m.ga`,
  },
  {
    slug: "bench", title: "Off the bench",
    question: "Which substitutes scored more than once?",
    method: "Named scorers recorded as used substitutes, ranked by goals in the game. Missing substitution records cannot qualify.",
    sql: `WITH s AS (${scorers}) SELECT s.match_id id,s.name || ' · ' || s.goals || ' goals as a substitute' detail,s.goals weight FROM s
      JOIN match_lineups l ON l.match_id=s.match_id AND l.player_id=s.player_id
      WHERE l.started=0 AND l.bench=0 AND l.player_side='united' AND s.goals>=2`,
  },
  {
    slug: "near", title: "One goal short",
    question: "Which high-scoring draws came in league seasons United finished second?",
    method: "Draws with at least two United goals in runner-up seasons, ranked by goals. Changing one result would not necessarily have won the title.",
    sql: `SELECT m.id,m.season || ' · second in ' || c.name detail,m.gf weight FROM matches m JOIN competitions c ON c.id=m.competition_id
      JOIN season_summaries s ON s.season=m.season AND s.competition_id=m.competition_id
      WHERE c.type='league' AND s.position=2 AND m.gf=m.ga AND m.gf>=2`,
  },
  {
    slug: "derby", title: "A different Manchester",
    question: "When did the derby change most between meetings?",
    method: "A defeat followed by victory in the next competitive Manchester derby. Ranked by the swing in United’s goal difference.",
    sql: `WITH derbies AS (SELECT id,gf-ga margin,LAG(gf-ga) OVER w last_margin,LAG(id) OVER w previous FROM matches WHERE opponent_id='manchester-city' WINDOW w AS (ORDER BY date,id))
      SELECT id,'A swing of ' || (margin-last_margin) || ' goals' detail,margin-last_margin weight,previous FROM derbies WHERE margin>0 AND last_margin<0`,
  },
  {
    slug: "after", title: "The game after",
    question: "How did United respond to losing by four or more?",
    method: "The next competitive fixture, even across seasons. Ranked by the margin of the response, strongest first.",
    sql: `WITH seq AS (${results}) SELECT id,'After losing ' || prev_for || '–' || prev_against || ' to ' || prev_name || ' on ' || prev_date detail,
      gf-ga weight,previous FROM seq WHERE prev_against-prev_for>=4`,
  },
];

type Finding = {id:string; date:string; gf:number; ga:number; opponent_name:string; detail:string; weight:number; previous?:string};
export function notebook() {
  return rules.map(({sql, ...rule}) => {
    const rows = getDb().prepare(`SELECT r.*, m.date, m.gf, m.ga, m.opponent_name FROM (${sql}) r
      JOIN matches m ON m.id=r.id ORDER BY r.weight DESC,m.date DESC,m.id,r.detail`).all() as Finding[];
    const seen = new Set<string>();
    return { ...rule, games: rows.filter(row => {
      if (seen.has(row.id)) return false;
      seen.add(row.id);
      return true;
    }) };
  });
}
