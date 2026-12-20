import assert from "node:assert/strict";
import test from "node:test";

import { playerAppearanceEndpoints, playerClubRanks, playersIndex } from "../lib/queries";

test("the player register and career ranks both exclude opposition own goals", () => {
  const players = playersIndex().filter((row) => row.player_id !== "own-goal");
  const best = playerClubRanks("george-best");
  assert.equal(playerClubRanks("own-goal"), null);
  assert.equal(best?.total, players.length);
  assert.equal(best?.goalRank, players.findIndex((row) => row.player_id === "george-best") + 1);
});

test("player plate endpoints use appearances rather than scoring matches", () => {
  const { debut, latest } = playerAppearanceEndpoints("wayne-rooney");
  assert.equal(debut?.id, "2004-09-28-fenerbahce-h");
  assert.equal(latest?.id, "2017-05-24-afc-ajax-n");
});

test("appearance endpoints work for a player without a goal record", () => {
  const { debut, latest } = playerAppearanceEndpoints("sergio-reguilon");
  assert.ok(debut);
  assert.ok(latest);
  assert.ok(debut.date <= latest.date);
});
