import test from "node:test";
import assert from "node:assert/strict";
import { buildSearchIndex } from "../lib/search/clientIndex";
import { runClientSearch, searchPageClient } from "../lib/search/clientSearch";
import { POPULAR_SEARCHES, MOBILE_SEARCH_SUGGESTIONS, RESHAPE_PROMPTS } from "../lib/search/examples";
import { coveragePercent } from "../lib/coveragePercent";
import { comparePlayers } from "../lib/compare";
import { coverageOverview, eventsForMatch } from "../lib/queries";

test("the published search examples resolve on both browser paths", () => {
  const index = JSON.parse(JSON.stringify(buildSearchIndex()));
  for (const q of [...RESHAPE_PROMPTS, ...POPULAR_SEARCHES.map(p => p.q), ...MOBILE_SEARCH_SUGGESTIONS.map(p => p.q)]) {
    const quick = runClientSearch(q, index);
    const full = searchPageClient(q, index);
    assert.ok(quick.displayTotal, q);
    assert.ok(full.shaped.length || full.questions.length || full.groups.length, q);
    assert.deepEqual(full.shaped, quick.shaped);
  }
  assert.match(runClientSearch("Did United ever beat Barcelona?", index).shaped[0].title, /Yes/);
  assert.match(runClientSearch("record away at Liverpool", index).shaped[0].href, /opponent=liverpool&venue=A/);
  assert.match(runClientSearch("biggest win in the 90s", index).shaped[0].summary, /9–0.*Ipswich/);
});

test("unknown assists are missing in both modes and in either order", () => {
  for (const reverse of [false, true]) {
    const a = "bobby-charlton", b = "wayne-rooney";
    const metric = comparePlayers(reverse ? b : a, reverse ? a : b)?.metrics.find(m => m.label === "Assists");
    assert.ok(metric);
    const key = reverse ? "b" : "a";
    assert.equal(metric[key], null);
    assert.equal(metric.rate?.[key], null);
    assert.ok(metric[reverse ? "a" : "b"]);
  }
});

test("rounding never presents partial coverage as complete", () => {
  assert.equal(coveragePercent(4874, 4875), ">99%");
  assert.equal(coveragePercent(0, 0), "—");
  assert.equal(coveragePercent(11, 11), "100%");
  const ledger = coverageOverview();
  assert.ok(ledger.withStartingLineups > 0 && ledger.withStartingLineups <= ledger.matches);
  assert.ok(ledger.completeScorers <= ledger.matches);
});

test("the Wednesday equaliser came in regulation time", () => {
  const goals = eventsForMatch("1993-04-10-sheffield-wednesday-h").filter(e => e.type === "goal");
  assert.deepEqual(goals.map(g => g.minute), [86, 90]);
  assert.equal(goals[1].added_time, 6);
});
