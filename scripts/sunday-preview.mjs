// Run from the repository root. No application build or network needed.
import { DatabaseSync } from "node:sqlite";
import { existsSync, writeFileSync } from "node:fs";
const db = new DatabaseSync("data/united.db", { readOnly: true });
const rows = (sql) => db.prepare(sql).all();
const players = rows(`select p.id,p.name,pp.position_label position,pp.bucket,
r.apps,r.goals,r.career,r.source_url url,r.stats_as_of asOf,
pm.local_path photo,pm.page_url credit,pm.artist,pm.license
from players p left join player_records r on r.player_id=p.id
left join player_positions pp on pp.player_id=p.id
left join player_media pm on pm.player_id=p.id
where r.apps is not null or exists (select 1 from player_totals t where t.player_id=p.id and t.scope='all' and t.apps>0)
order by r.apps desc,p.name`);
const names = new Map(
  rows("select id,name from players").map((p) => [p.id, p.name]),
);
const ids = new Map(players.map((p, i) => [p.id, i]));
for (const p of players) {
  if (p.id === "george-best") p.photo = "/media/journey/george-best.webp";
  if (p.photo && !existsSync("public" + p.photo)) p.photo = null;
}
const matches =
  rows(`select m.id,m.date,m.season,c.name cup,m.round,m.opponent_name opponent,m.venue,s.name ground,
m.attendance,m.gf,m.ga,m.aet,m.pen_gf,m.pen_ga,m.result,m.events_complete complete,m.sources
from matches m join competitions c on c.id=m.competition_id left join stadiums s on s.id=m.stadium_id order by m.date desc,m.id`);
const byId = new Map(
  matches.map((m) => {
    m.sources = JSON.parse(m.sources || "[]");
    m.starts = [];
    m.subs = [];
    m.scorers = [];
    return [m.id, m];
  }),
);
for (const r of rows(
  "select match_id,player_id,started from match_lineups where player_side='united' and bench=0 order by match_id,seq",
)) {
  if (!ids.has(r.player_id)) throw Error(r.player_id);
  byId
    .get(r.match_id)
    [r.started ? "starts" : "subs"].push(ids.get(r.player_id));
}
for (const e of rows(
  "select match_id,player_id,minute,added_time,type from match_events where type in ('goal','pen-goal','own-goal-for') order by match_id,minute nulls last,added_time",
)) {
  const own = e.type === "own-goal-for";
  byId
    .get(e.match_id)
    .scorers.push([
      own
        ? null
        : (ids.get(e.player_id) ?? names.get(e.player_id) ?? "unknown"),
      e.minute,
      e.added_time,
      own ? "og" : e.type === "pen-goal" ? "pen" : "",
    ]);
}
db.close();
writeFileSync(
  "design-mocks/sunday/snapshot.js",
  "window.edition=" + JSON.stringify({ players, matches }) + ";\n",
);
console.log(matches.length, "fixtures,", players.length, "players");
