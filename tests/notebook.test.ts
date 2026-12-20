import test from "node:test";
import assert from "node:assert/strict";
import { notebook } from "../lib/notebook";
import { allMatchIds, eventsForMatch } from "../lib/queries";

test("notebook rules return unique, ranked, verifiable records", () => {
  const ids = new Set(allMatchIds());
  const rows = notebook();
  assert.equal(new Set(rows.map(r => r.slug)).size, 10);
  for (const rule of rows) {
    assert.ok(rule.games.length, rule.slug);
    assert.equal(new Set(rule.games.map(g => g.id)).size, rule.games.length);
    for (const [i, g] of rule.games.entries()) {
      assert.ok(ids.has(g.id) && g.detail);
      if (g.previous) assert.ok(ids.has(g.previous) && g.previous !== g.id);
      if (i) assert.ok(g.weight <= rule.games[i-1].weight);
    }
  }
  assert.ok(rows.find(r => r.slug === "equaliser")?.games.some(g => g.id === "1999-05-26-bayern-munich-n"));
  assert.ok(rows.find(r => r.slug === "pairs")?.games.some(g => g.id === "1995-03-04-ipswich-town-h"));
});

import { notebookFeature } from "../lib/notebookFeatures";
test("feature copy is withheld if the verified score changes", () => {
  const m = {id:"1999-05-26-bayern-munich-n",gf:2,ga:1};
  assert.ok(notebookFeature("equaliser",[m]).copy);
  assert.equal(notebookFeature("equaliser",[{...m,ga:2}]).copy,null);
  assert.equal(notebookFeature("equaliser",[{...m,id:"other"}]).copy,null);
});

test("named player credits and clocks agree with the three reviewed leads", () => {
  const clocks = (id:string, player:string) => eventsForMatch(id)
    .filter(e => e.type === "goal" && e.player_id === player)
    .map(e => [e.minute, e.added_time ?? 0]);
  const final = "1999-05-26-bayern-munich-n";
  assert.deepEqual(clocks(final,"teddy-sheringham"),[[90,1]]);
  assert.deepEqual(clocks(final,"ole-gunnar-solskj-r"),[[90,3]]);
  const rout = "1995-03-04-ipswich-town-h";
  assert.deepEqual(clocks(rout,"andy-cole").map(c=>c[0]),[24,37,53,65,89]);
  assert.deepEqual(clocks(rout,"mark-hughes").map(c=>c[0]),[54,59]);
  const forest = "1999-02-06-nottingham-forest-a";
  assert.equal(clocks(forest,"andy-cole").length,2);
  assert.equal(clocks(forest,"dwight-yorke").length,2);
  assert.deepEqual(clocks(forest,"ole-gunnar-solskj-r").map(c=>c[0]),[80,88,90,90]);
});
