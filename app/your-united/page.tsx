import { getDb } from "@/lib/db";
import { honourSeasonMarkers } from "@/lib/queries";
import { recordSeoMetadata } from "@/lib/seo";
import { supporterYears, type Game } from "@/lib/supporterYears";
import { YourUnited } from "@/components/YourUnited";

export const metadata = recordSeoMetadata("/your-united", "Your United", "Pick the season you became a Manchester United supporter. Compare your memories, scorers and trophies with another generation.");

export default function YourUnitedPage() {
  const db = getDb();
  const games = db.prepare(`WITH goals AS (
      SELECT match_id, COUNT(*) total, COUNT(minute) timed,
        SUM(type IN ('goal','pen-goal','own-goal-for')) scored,
        SUM(minute <= 45 AND type IN ('goal','pen-goal','own-goal-for')) htf,
        SUM(minute <= 45 AND type IN ('opp-goal','own-goal-against')) hta
      FROM match_events
      WHERE type IN ('goal','pen-goal','own-goal-for','opp-goal','own-goal-against')
      GROUP BY match_id
    )
    SELECT m.id,m.date,m.season,m.opponent_name,m.gf,m.ga,
      CASE WHEN m.ht_gf IS NOT NULL AND m.ht_ga IS NOT NULL THEN m.ht_gf
        WHEN m.gf+m.ga=0 THEN 0 WHEN total=timed AND total=m.gf+m.ga AND scored=m.gf THEN htf END ht_gf,
      CASE WHEN m.ht_gf IS NOT NULL AND m.ht_ga IS NOT NULL THEN m.ht_ga
        WHEN m.gf+m.ga=0 THEN 0 WHEN total=timed AND total=m.gf+m.ga AND scored=m.gf THEN hta END ht_ga,
      m.manager_id,mg.name manager_name
    FROM matches m LEFT JOIN managers mg ON mg.id=m.manager_id
    LEFT JOIN goals ON goals.match_id=m.id ORDER BY m.date`).all() as Game[];
  const goals = db.prepare(`SELECT e.match_id,e.player_id,p.name FROM match_events e JOIN players p ON e.player_id=p.id
    WHERE e.type IN ('goal','pen-goal') AND e.player_side='united'`).all() as Parameters<typeof supporterYears>[1];
  const appearances = db.prepare(`SELECT l.match_id,l.player_id,p.name FROM match_lineups l JOIN players p ON l.player_id=p.id
    WHERE l.bench=0 AND l.player_side='united'`).all() as Parameters<typeof supporterYears>[2];
  const years = supporterYears(games, goals, appearances, honourSeasonMarkers());
  return <YourUnited years={years} through={games[games.length-1].date} />;
}
