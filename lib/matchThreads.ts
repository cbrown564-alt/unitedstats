import type { EventRow, MatchRow } from "./queries";
import type { RecordStory } from "./recordStories";

type Fixture = Pick<MatchRow, "id" | "date" | "opponent_id" | "opponent_name" | "gf" | "ga" | "season">;
type Goal = Pick<EventRow, "type" | "player_id" | "player_display_name" | "minute" | "added_time">;

// Build the two chronological indexes once per export. Adjacency always excludes
// the current match. A second visit to a pairing should move the reader on.
export function threadIndex(fixtures: Fixture[]) {
  const opponents = new Map<string, Fixture[]>();
  const scores = new Map<string, Fixture[]>();
  const dates = [...fixtures].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  for (const m of dates) {
    for (const [map, key] of [[opponents, m.opponent_id], [scores, m.gf + "-" + m.ga]] as const) {
      const group = map.get(key) ?? [];
      group.push(m);
      map.set(key, group);
    }
  }
  return { dates, opponents, scores, positions: new Map(dates.map((g,i) => [g.id,i])) };
}

export function followMatch(index: ReturnType<typeof threadIndex>, m: Fixture, events: Goal[], authored: RecordStory[]): RecordStory[] {
  const links = authored.filter(link => link.href !== "/explore");
  function add(link: RecordStory) {
    if (!links.some(item => item.href === link.href)) links.push(link);
  }
  function fixture(game: Fixture | undefined, title: string) {
    if (!game || game.id === m.id) return;
    add({ title, href: "/record?kind=match&id=" + encodeURIComponent(game.id),
      reason: game.date + " · United " + game.gf + "–" + game.ga + " " + game.opponent_name });
  }
  const meetings = index.opponents.get(m.opponent_id) ?? [];
  const at = meetings.findIndex(g => g.id === m.id);
  if (at >= 0) {
    const next = meetings[at + 1];
    fixture(next ?? meetings[at - 1], (next ? "The next meeting with " : "The previous meeting with ") + m.opponent_name);
  }
  const goals = events.filter(e => e.type === "goal" || e.type === "pen-goal")
    .sort((a, b) => (b.minute ?? -1) - (a.minute ?? -1) || (b.added_time ?? 0) - (a.added_time ?? 0));
  const last = goals[0];
  if (last?.player_id && last.player_display_name && (last.minute ?? 0) >= 86 && (last.minute ?? 0) <= 90) {
    add({ href: "/matches?scorer=" + encodeURIComponent(last.player_id), title: last.player_display_name + " on the scoresheet",
      reason: "From a goal at " + last.minute + (last.added_time ? "+" + last.added_time : "") + "′ to every recorded scoring appearance." });
  }
  if (goals.some(e => e.minute != null && e.minute >= 86 && e.minute <= 90)) {
    add({ href: "/questions/late-goals", title: "Was Fergie time unique to Fergie?", reason: "Compare this late goal with the timing of United goals across eras." });
  }
  if (m.gf + m.ga >= 4) {
    const echoes = index.scores.get(m.gf + "-" + m.ga) ?? [];
    const echo = echoes.find(g => g.id !== m.id && g.opponent_id !== m.opponent_id && g.season !== m.season);
    fixture(echo, "The same score in another season");
  }
  const position = index.positions.get(m.id) ?? -1;
  if (position >= 0) fixture(index.dates[position + 1] ?? index.dates[position - 1],
    position + 1 < index.dates.length ? "What happened next?" : "The game before");
  add({ href: "/matches?opponent=" + encodeURIComponent(m.opponent_id), title: "United v " + m.opponent_name,
    reason: meetings.length + (meetings.length === 1 ? " recorded meeting." : " recorded meetings. Trace the results across seasons.") });
  add({ href: "/matches?season=" + encodeURIComponent(m.season), title: m.season + " in full", reason: "See where this result fits in the season." });
  return links.slice(0, 3);
}
