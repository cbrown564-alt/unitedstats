import type { ShapedAnswer } from "./intent";
import type { SearchIndex } from "./clientIndex";
import { fold } from "./fold";

export function recordAnswers(query: string, index: SearchIndex): ShapedAnswer[] {
  const q = fold(query);
  const preset = index.answers?.[q];
  if (Array.isArray(preset) && preset.length) return preset;
  const vs = /^(?:did (?:manchester )?united (?:ever )?beat|record (away at|at home to|against|vs)|vs) (.+)$/.exec(q);
  const decade = /^(biggest win|heaviest defeat) (?:in |of )(?:the )?((?:18|19|20)?\d0)s$/.exec(q);
  if (!vs && !decade) return [];
  const coverage = { grade: "complete", label: "results" } as const;
  if (decade) {
    const year = Number(decade[2]);
    const first = year >= 100 ? year : year + (year <= 20 ? 2000 : 1900);
    const sign = decade[1] === "biggest win" ? 1 : -1;
    const games = Object.entries(index.dates).filter(([d]) => +d.slice(0, 4) >= first && +d.slice(0, 4) < first + 10)
      .flatMap(([date, hits]) => hits.map(hit => ({ ...hit, date, margin: sign * (hit.gf - hit.ga) })))
      .filter(g => g.margin > 0).sort((a, b) => b.margin - a.margin || a.date.localeCompare(b.date));
    const top = games[0];
    if (!top) return [];
    const tied = games.filter(g => g.margin === top.margin).length;
    return [{
      title: (sign === 1 ? "Biggest win" : "Heaviest defeat") + " in the " + first + "s",
      summary: top.gf + "–" + top.ga + " v " + top.opponent_name + " · " + top.date + (tied > 1 ? " · one of " + tied + " tied" : ""),
      href: "/match/" + top.id, hrefLabel: "Open match →", coverage,
    }];
  }
  if (!vs) return [];
  const club = (s: string) => fold(s).replace(/^fc | fc$/g, "");
  const ids = new Set(index.rows.filter(row => row.kind === "opponent" && club(row.label) === club(vs[2])).map(row => row.entity_id));
  if (ids.size !== 1) return [];
  const [id] = ids;
  const venue = vs[1] === "away at" ? "A" : vs[1] === "at home to" ? "H" : "";
  const games = Object.values(index.dates).flat().filter(g => g.opponent_id === id && (!venue || g.venue === venue));
  if (!games.length) return [];
  const wins = games.filter(g => g.gf > g.ga).length;
  const draws = games.filter(g => g.gf === g.ga).length;
  return [{
    title: (q.startsWith("did ") ? (wins ? "Yes. " : "No. ") : "") + "Record " + (vs[1] || "against") + " " + games[0].opponent_name,
    summary: games.length + " matches · " + wins + "W · " + draws + "D · " + (games.length - wins - draws) + "L",
    href: "/matches?opponent=" + encodeURIComponent(id) + (venue ? "&venue=" + venue : ""), hrefLabel: "All meetings →", coverage,
  }];
}
