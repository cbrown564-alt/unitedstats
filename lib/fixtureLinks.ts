import { getDb } from "./db";
import { cachedQuery } from "./queryCache";
import type { EventRow, MatchRow } from "./queries";
import { followMatch, threadIndex } from "./matchThreads";
import { recordStories } from "./recordStories";

export function fixtureLinks(match: MatchRow, events: EventRow[]) {
  const index = cachedQuery("match-continuations", 300_000, () => threadIndex(
    getDb().prepare("SELECT id, date, season, opponent_id, opponent_name, gf, ga FROM matches").all() as Parameters<typeof threadIndex>[0],
  ));
  return followMatch(index, match, events, recordStories("match", match.id, match.season));
}
