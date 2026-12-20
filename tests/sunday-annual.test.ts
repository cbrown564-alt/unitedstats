import PlayersPage from "../app/players/page";
import SeasonsPage from "../app/seasons/page";
import ManagersPage from "../app/managers/page";
import { managersIndex, seasonsIndex } from "../lib/queries";
import { managerSplits } from "../lib/trails";
import ManagerPage from "../app/manager/[id]/page";
import OpponentPage from "../app/opponent/[id]/page";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import MatchPage from "../app/match/[id]/page";
import PlayerPage from "../app/player/[id]/page";
import SeasonPage from "../app/seasons/[season]/page";

const player = async (id: string) => renderToStaticMarkup(await PlayerPage({ params: Promise.resolve({ id }) }));
const season = async (season: string) =>
  renderToStaticMarkup(await SeasonPage({ params: Promise.resolve({ season }) }));
const match = async (id: string) => renderToStaticMarkup(await MatchPage({ params: Promise.resolve({ id }) }));

test("a career total without line-ups has no invented debut, blank portrait or empty register", async () => {
  const html = await player("jack-hall");
  assert.match(html, /73 appearances/);
  assert.match(html, /No match line-ups/);
  assert.doesNotMatch(html, /<figure|Match register|First recorded appearance|id="seasons"|role="tablist"/);
});

test("one appearance stays one match and has a route back to the season", async () => {
  const html = await player("a-longton");
  assert.match(html, /1 appearance/);
  assert.match(html, /1886-10-30-fleetwood-rangers-a/);
  assert.match(html, /href="\/seasons\/1886-87"/);
  assert.doesNotMatch(html, /1886–1886|Latest recorded appearance|Career charts/);
});

test("the one-tie season prints the fixture without a league table or manager portrait", async () => {
  const html = await season("1886-87");
  assert.match(html, /Newton Heath/);
  assert.match(html, /only fixture on record/);
  assert.match(html, /Fleetwood Rangers/);
  assert.doesNotMatch(html, /<figure|league-table|Form across all/);
});

test("the Treble review separates top-flight titles from second division wins and links the scorer", async () => {
  const html = await season("1998-99");
  assert.match(html, /12th top-flight title/);
  assert.match(html, /href="\/player\/dwight-yorke"/);
  assert.match(html, /1999-05-26-bayern-munich-n/);
});

test("a fixture without scorers or starters retains its result and sources", async () => {
  const html = await match("1985-12-04-everton-a");
  assert.match(html, /Everton[\s\S]*1–0[\s\S]*Manchester United/);
  assert.match(html, /No scorers are recorded. No starting line-up is recorded/);
  assert.match(html, /Sources/);
  assert.doesNotMatch(html, /View formation|Match timeline and replay|United XI/);
});

test("partial goal times preserve the known minutes without a misleading replay", async () => {
  const html = await match("1890-01-18-preston-north-end-a");
  assert.match(html, /Jimmy Ross/);
  assert.match(html, /10′/);
  assert.doesNotMatch(html, /Match timeline and replay/);
});

test("a shoot-out separates the result from the drawn score and drops malformed scorer labels", async () => {
  const html = await match("2025-08-27-grimsby-town-a");
  assert.match(html, /2–2/);
  assert.match(html, /11–12 on penalties/);
  assert.match(html, /Some scorers are missing/);
  assert.doesNotMatch(html, /Tournament Goal Assist/);
});

const manager = async (id: string) => renderToStaticMarkup(await ManagerPage({ params: Promise.resolve({ id }) }));
const opponent = async (id: string) => renderToStaticMarkup(await OpponentPage({ params: Promise.resolve({ id }) }));

test("Busby’s three spells and major honours link back to the record", async () => {
  const html = await manager("matt-busby");
  assert.match(html, /1,141 matches/);
  assert.deepEqual(
    [...html.matchAll(/Spell \d · (\d+) matches/g)].map((m) => Number(m[1])),
    [556, 564, 21],
  );
  assert.match(html, /href="\/opponent\/benfica"/);
  assert.match(html, /annual-honours-list[\s\S]*1968-05-29-benfica-n/);
  assert.match(html, /href="\/matches\?manager=matt-busby"/);
});

test("Murphy’s short spell has no empty portrait or honours table", async () => {
  const html = await manager("jimmy-murphy");
  assert.match(html, /21 matches/);
  assert.doesNotMatch(html, /<figure|annual-honours-list/);
});

test("Benfica links each meeting and season separately, including the 1966 quarter-final legs and Wembley", async () => {
  const html = await opponent("benfica");
  assert.equal(html.match(/class="meeting-report"/g)?.length, 11);
  assert.equal(html.match(/class="meeting-season"/g)?.length, 11);
  assert.match(html, /1966-02-02-benfica-h/);
  assert.match(html, /1966-03-09-benfica-a/);
  assert.match(html, /1968-05-29-benfica-n/);
  assert.match(html, /href="\/manager\/matt-busby"/);
});

test("one meeting omits redundant tables while long histories retain the full archive tab", async () => {
  const html = await opponent("fleetwood-rangers");
  assert.match(html, /Newton Heath/);
  assert.match(html, /1886-10-30-fleetwood-rangers-a/);
  assert.doesNotMatch(html, /annual-ledger|role="tablist"|Form across meetings/);
  const long = await opponent("liverpool");
  assert.equal(long.match(/class="meeting-report"/g)?.length, 8);
  assert.match(long, /role="tablist"/);
});

test("both manager tables account for every result and goal", () => {
  for (const manager of managersIndex()) {
    const s = managerSplits(manager.id);
    for (const rows of [
      [s.home, s.away, s.neutral],
      [s.league, s.domesticCup, s.europeanCup, s.world],
    ]) {
      for (const key of ["p", "w", "d", "l", "gf", "ga"] as const) {
        assert.equal(
          rows.reduce((n, row) => n + row[key], 0),
          manager[key],
          `${manager.id} ${key}`,
        );
      }
    }
  }
});

test("the player index leads from Best to his debut and keeps the sortable register above the charts", () => {
  const html = renderToStaticMarkup(PlayersPage());
  assert.match(html, /1963-09-14-west-bromwich-albion-h/);
  assert.match(html, /href="\/player\/george-best"/);
  assert.match(html, /name="q"/);
  assert.match(html, /sort=apps&amp;dir=desc/);
  assert.match(html, /class="register-table player-list"[\s\S]*Compare appearances and goals/);
  assert.doesNotMatch(html, /href="\/player\/own-goal"/);
});

test("season tables cover the complete archive including cup-only years and shared Shields", () => {
  const html = renderToStaticMarkup(SeasonsPage());
  const tables = [...html.matchAll(/<table class="register-table season-list">([\s\S]*?)<\/table>/g)]
    .map((m) => m[1])
    .join("");
  assert.equal((tables.match(/<th scope="row">/g) ?? []).length, new Set(seasonsIndex().map((s) => s.season)).size);
  assert.match(tables, /1886–87[\s\S]*Cup only/);
  assert.match(tables, /1967–68[\s\S]*European Cup won[\s\S]*Shield shared/);
  assert.match(tables, /1998–99[\s\S]*Champions League won/);
  assert.match(html, /href="#decade-1960s"/);
});

test("each manager has a row, including caretakers and managers with multiple spells", () => {
  const html = renderToStaticMarkup(ManagersPage());
  assert.equal((html.match(/<th scope="row">/g) ?? []).length, managersIndex().filter((m) => m.p).length);
  assert.match(html, /href="#era-busby"/);
  assert.match(html, /Sir Matt Busby<\/a><small>Manager · 3 spells/);
  assert.match(html, /href="\/manager\/darren-fletcher"/);
});

test("the front page links to the same nine matches in the European Cup supplement", async () => {
  const { default: Home } = await import("../app/page");
  const { buildMatchesCatalog } = await import("../lib/matches/catalog");
  const { buildMatchesPageView } = await import("../lib/buildMatchesPageView");
  const { MatchesPageBody } = await import("../components/matches/MatchesPageBody");
  const home = renderToStaticMarkup(Home());
  const road = home.split('class="front-road"')[1].split("</aside>")[0];
  const link = road.match(/href="\/matches\?([^"]+)"/)?.[1];
  assert.ok(link);
  const catalog = buildMatchesCatalog();
  const view = buildMatchesPageView(Object.fromEntries(new URLSearchParams(link.replaceAll("&amp;", "&"))), catalog);
  const dates = (html: string) => [...html.matchAll(/<time dateTime="([^"]+)"/gi)].map((m) => m[1]);
  assert.equal(view.total, 9);
  assert.equal(view.rows[0].opponent_id, "hibernians");
  assert.equal(view.rows.at(-1)?.id, "1968-05-29-benfica-n");
  assert.deepEqual(
    dates(road),
    view.rows.map((r) => r.date),
  );
  const render = (data: typeof view) =>
    renderToStaticMarkup(MatchesPageBody({ view: data, published: ["1968-05-29-benfica-n"] }));
  const sheet = render(view);
  assert.deepEqual(dates(sheet), dates(road));
  assert.equal((sheet.match(/href="\/match\/1968-05-29-benfica-n"/g) ?? []).length, 2);
  assert.match(sheet, /href="\/seasons\/1967-68"/);
  assert.match(sheet, /a\.e\.t/);
  assert.match(sheet, /href="\/player\/george-best"/);
  const empty = render(buildMatchesPageView({ ...view.params, opponent: "liverpool" }, catalog));
  assert.match(empty, /Clear filters/);
  assert.doesNotMatch(empty, /Leading scorers|fb-run/);
});

test("Brentford's XI uses typical positions without changing match roles", async () => {
  const { lineupForMatch } = await import("../lib/queries");
  const { pitchPlacement } = await import("../lib/placement");
  const { FormationPitch } = await import("../components/FormationPitch");
  const { createElement } = await import("react");
  const starters = lineupForMatch("2026-11-28-brentford-h").filter((p) => p.started && p.player_side === "united");
  assert.equal(starters.length, 11);
  for (const [id, band] of Object.entries({
    "senne-lammens": "GK",
    "patrick-dorgu": "MID",
    "leny-yoro": "DEF",
    "youri-tielemans": "MID",
  })) {
    const p = starters.find((p) => p.player_id === id)!;
    assert.equal(p.role, null);
    assert.equal(pitchPlacement(p, 2026)?.band, band);
  }
  const render = (players: typeof starters) =>
    renderToStaticMarkup(createElement(FormationPitch, { starters: players, decade: "2026" }));
  const html = render(starters);
  assert.equal(html.match(/class="team-shirt"/g)?.length, 11);
  assert.match(html, /Estimated positions/);
  assert.match(html, /4–4–2/);
  assert.doesNotMatch(html, /Position unknown|linearGradient/);
  const incomplete = render([
    { ...starters[0], typical_role: undefined, career_band: null, career_label: null, shirt: null },
    ...starters.slice(1),
  ]);
  assert.match(incomplete, /Position unknown/);
  assert.match(incomplete, /Shirt number not recorded/);
  assert.doesNotMatch(incomplete, /4–4–2/);
});
