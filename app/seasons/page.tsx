import {
  seasonsIndex,
  seasonCupLastResults,
  seasonCupAwards,
  leagueResultsBySeason,
  allManagerTenures,
  type SeasonSummary,
} from "@/lib/queries";
import { decadeBriefs } from "@/lib/narrative";
import { DecadeLaps } from "@/components/seasons/DecadeLaps";
import { ArchiveIndex } from "@/components/ArchiveIndex";
import { ClubThread, type FinishPoint } from "@/components/ClubThread";
import { JumpRail } from "@/components/JumpRail";
import { cupVerdict } from "@/components/seasons/seasonLedgerLanes";
import { fmtNum } from "@/lib/format";
import { listSeo, seoMetadata } from "@/lib/seo";
import { seasonHref, matchHref } from "@/lib/publishedHref";

export const metadata = seoMetadata(listSeo.seasons.title, listSeo.seasons.description);

function ordinal(n: number) {
  const v = n % 100;
  return n + (v >= 11 && v <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th"));
}

const isTopFlight = (s: SeasonSummary) =>
  s.competition_name === "First Division" || s.competition_name === "Premier League";

const shortNames: Record<string, string> = {
  "charity-shield": "Shield",
  "champions-league": "Champions League",
  "europa-league": "Europa League",
  "cup-winners-cup": "Cup Winners’ Cup",
  "test-match": "Test match",
  "fifa-club-world-cup": "Club World Cup",
};

export default function SeasonsPage() {
  const summaries = seasonsIndex();
  const bySeason = new Map<string, SeasonSummary[]>();
  for (const s of summaries) {
    const list = bySeason.get(s.season) ?? [];
    list.push(s);
    bySeason.set(s.season, list);
  }
  const awards = seasonCupAwards();
  const outcomes = new Map(seasonCupLastResults().map((r) => [`${r.season}:${r.competition_id}`, r.last_outcome]));
  const briefs = decadeBriefs();
  const leagueResults = leagueResultsBySeason();
  const points: FinishPoint[] = summaries
    .filter((s) => s.type === "league" && s.position != null)
    .map((s) => ({
      season: s.season,
      year: Number(s.season.slice(0, 4)),
      competition: s.competition_name,
      tier: isTopFlight(s) ? "top" : "second",
      position: s.position!,
      size: s.league_size ?? 0,
    }));
  const rows = [...bySeason].map(([season, comps]) => {
    const league = comps.find((c) => c.type === "league");
    const cups = comps
      .filter((c) => c.type !== "league")
      .map((c) => {
        const key = `${season}:${c.competition_id}`;
        const outcome = outcomes.get(key);
        const won = awards.has(key);
        const verdict = cupVerdict(c, outcome);
        const label = won
          ? outcome === "D"
            ? "shared"
            : "won"
          : c.type === "world" || c.type === "super-cup"
            ? c.furthest_round
            : verdict.label;
        return {
          id: c.competition_id,
          won,
          text: [shortNames[c.competition_id] ?? c.competition_name, label].filter(Boolean).join(" "),
        };
      });
    const totals = comps.reduce(
      (a, c) => ({ p: a.p + c.p, w: a.w + c.w, d: a.d + c.d, l: a.l + c.l, gf: a.gf + c.gf, ga: a.ga + c.ga }),
      { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 },
    );
    return {
      season,
      league,
      cups,
      totals,
      decade: season.slice(0, 3) + "0s",
      champions: !!league && isTopFlight(league) && league.position === 1,
    };
  });
  const decades = [...new Set(rows.map((r) => r.decade))].map((decade) => {
    const group = rows.filter((r) => r.decade === decade);
    return {
      decade,
      group,
      titles: group.filter((r) => r.champions).length,
      matches: group.reduce((a, r) => a + r.totals.p, 0),
    };
  });
  const chips = decades.map(({ decade, matches }) => ({
    key: decade,
    label: decade,
    anchor: decade,
    n: matches,
    seasons: [decade],
  }));
  return (
    <div className="register">
      <ArchiveIndex
        title="Seasons"
        count={`${rows.length} seasons · ${fmtNum(decades.reduce((n, d) => n + d.matches, 0))} matches`}
        portrait={{ kind: "player", id: "peter-schmeichel", name: "Peter Schmeichel" }}
        heading="European Cup wins"
        entries={[
          { name: "Wembley", href: matchHref("1968-05-29-benfica-n"), value: "1967–68" },
          { name: "Barcelona", href: matchHref("1999-05-26-bayern-munich-n"), value: "1998–99" },
          { name: "Moscow", href: matchHref("2008-05-21-chelsea-n"), value: "2007–08" },
        ]}
      >
        United went from league champions to Treble winners in ten days in <a href={seasonHref("1998-99")}>1998–99</a>.{" "}
        <a href="/player/peter-schmeichel">Peter Schmeichel</a> finished his United career in{" "}
        <a href={matchHref("1999-05-26-bayern-munich-n")}>Barcelona</a>.
      </ArchiveIndex>
      <JumpRail chips={chips} label="Jump to a decade" idPrefix="decade" sticky />
      <p className="register-key">
        All competitions, newest first. League positions are shown where recorded. Titles count the top division only.
      </p>
      {decades.map(({ decade, group, titles, matches }) => {
        const cups = briefs.get(decade)?.cupsWon ?? 0;
        return (
          <section className="register-group" key={decade} id={`decade-${decade}`}>
            <div className="register-heading">
              <h2>{decade}</h2>
              <span>
                {[
                  titles ? `${titles} ${titles === 1 ? "title" : "titles"}` : null,
                  cups ? `${cups} ${cups === 1 ? "cup" : "cups"}` : null,
                  `${matches} matches`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </div>
            <table className="register-table season-list">
              <caption className="sr-only">{decade} · all competitions</caption>
              <thead>
                <tr>
                  <th className="col-name" scope="col">
                    Season
                  </th>
                  {["P", "W", "D", "L", "F", "A"].map((label) => (
                    <th key={label} scope="col">
                      {label}
                    </th>
                  ))}
                  <th scope="col" className="wide-facts">
                    Cup campaigns
                  </th>
                </tr>
              </thead>
              <tbody>
                {group.map(({ season, league, cups, totals: r, champions }) => {
                  const results = cups.map(({ text, id, won }, i) => (
                    <span key={id}>
                      {i > 0 && " · "}
                      {won ? <b>{text}</b> : text}
                    </span>
                  ));
                  return (
                    <tr key={season}>
                      <th scope="row">
                        <a href={seasonHref(season)}>{season.replace("-", "–")}</a>
                        <small>
                          {league ? (
                            <span className={champions ? "font-bold text-ink" : ""}>
                              {league.competition_name}
                              {league.position != null && ` · ${ordinal(league.position)}`}
                            </span>
                          ) : (
                            "Cup only"
                          )}
                        </small>
                        <small className="compact-facts">{results}</small>
                      </th>
                      <td>{r.p}</td>
                      <td>{r.w}</td>
                      <td className="text-draw">{r.d}</td>
                      <td className="text-loss">{r.l}</td>
                      <td>{r.gf}</td>
                      <td>{r.ga}</td>
                      <td className="wide-facts">{results.length ? results : "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        );
      })}
      <details className="paper-disclosure">
        <summary>League finishes across the eras</summary>
        <ClubThread
          points={points}
          reigns={allManagerTenures().map((t) => ({
            managerId: t.manager_id,
            name: t.name,
            from: t.date_from,
            to: t.date_to,
          }))}
        />
        {decades.map(({ decade, group }) => {
          const laps = group
            .filter((r) => r.league)
            .reverse()
            .map((r) => ({
              season: r.season,
              href: seasonHref(r.season),
              results: leagueResults.get(r.season) ?? [],
              champions: r.champions,
              position: r.league?.position ?? null,
            }));
          return (
            laps.length > 0 && (
              <div key={decade}>
                <h3 className="paper-label">{decade}</h3>
                <DecadeLaps laps={laps} />
              </div>
            )
          );
        })}
      </details>
    </div>
  );
}
