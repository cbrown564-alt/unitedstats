import assert from "node:assert/strict";
import test from "node:test";
import { followMatch, threadIndex } from "../lib/matchThreads";

const games = ["2009-09-20", "2009-09-23", "2010-01-19"].map((date,i) => ({
  id: date, date, season: "2009-10", gf: i === 0 ? 4 : 1, ga: i === 0 ? 3 : 0,
  opponent_id: i === 1 ? "wolves" : "manchester-city", opponent_name: i === 1 ? "Wolves" : "Manchester City",
}));
const index = threadIndex([...games].reverse());
test("a late derby goal links to the next meeting, the scorer and late goals", () => {
  const links = followMatch(index, games[0], [{ type: "goal", player_id: "michael-owen", player_display_name: "Michael Owen", minute: 90, added_time: 6 }], []);
  assert.deepEqual(links.map(l => l.href), ["/record?kind=match&id=2010-01-19", "/matches?scorer=michael-owen", "/questions/late-goals"]);
});
test("authored links win and sparse records still continue without loops", () => {
  const story = { href: "/stories/fergie-time", title: "Fergie time", reason: "Late goals" };
  for (const game of games) {
    const links = followMatch(index, game, [], [story]);
    assert.equal(links[0], story);
    assert.equal(new Set(links.map(l => l.href)).size, 3);
    assert.ok(!links.some(l => l.href.endsWith(game.id)));
  }
});
