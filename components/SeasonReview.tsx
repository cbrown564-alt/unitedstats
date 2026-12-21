import { AnnualPortrait } from "./AnnualPortrait";
import Link from "next/link";
import type { ReactNode } from "react";
import type { MatchRow } from "@/lib/queries";
import { fmtDate, tallyWdl, scoreNote, clubName } from "@/lib/format";
import type { seasonNarrative } from "@/lib/narrative";
import { matchHref, playerHref } from "@/lib/publishedHref";
import { EditionLine } from "./Annual";

export function SeasonReview({
  matches,
  competitions,
  children,
}: {
  matches: MatchRow[];
  competitions: Map<string, MatchRow[]>;
  children: ReactNode;
}) {
  const season = matches[0].season;
  const label = season.replace("-", "–");
  return (
    <header className="annual">
      <EditionLine path={`/seasons/${season}`} title={`${clubName(matches[0].date)} ${label} season`}>
        Season review · <span className="archive-date">{label}</span>
      </EditionLine>
      <div className="annual-season">
        <div className="annual-copy">{children}</div>
        <aside>
          <h2>The season in figures</h2>
          <table>
            <thead>
              <tr>
                {["Competition", "P", "W", "D", "L", "F", "A"].map((label) => (
                  <th scope="col" key={label}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...competitions.entries(), ...(competitions.size > 1 ? [["Total", matches] as const] : [])].map(
                ([name, rows]) => {
                  const { w, d, l } = tallyWdl(rows);
                  return (
                    <tr key={name}>
                      <th scope="row">
                        {name !== "Total" && rows[0].competition_id === "charity-shield" && season < "2002"
                          ? "Charity Shield"
                          : name}
                      </th>
                      <td>{rows.length}</td>
                      <td>{w}</td>
                      <td className="text-draw">{d}</td>
                      <td className="text-loss">{l}</td>
                      <td>{rows.reduce((sum, m) => sum + m.gf, 0)}</td>
                      <td>{rows.reduce((sum, m) => sum + m.ga, 0)}</td>
                    </tr>
                  );
                },
              )}
            </tbody>
          </table>
          <Link className="annual-more" href={`/matches?season=${season}`}>
            {matches.length === 1 ? "This match" : `All ${matches.length} matches`} in The Form Book →
          </Link>
        </aside>
      </div>
    </header>
  );
}

export function SeasonLead({
  matches,
  narrative,
  headline,
  awards,
}: {
  matches: MatchRow[];
  narrative: ReturnType<typeof seasonNarrative>;
  headline: string;
  awards: MatchRow[];
}) {
  const first = matches[0];
  const { scorer, sentences } = narrative;

  const managers = new Map(
    matches.flatMap((m) => (m.manager_id && m.manager_name ? [[m.manager_id, m.manager_name] as const] : [])),
  );
  const [manager] = managers;
  return (
    <>
      <h1>{headline}</h1>
      {managers.size === 1 && <AnnualPortrait kind="manager" id={manager[0]} name={manager[1]} />}
      {sentences.length > 0 ? (
        <p>{sentences.join(" ")}</p>
      ) : (
        <p>
          {clubName(first.date)} played <Link href={matchHref(first.id)}>{first.opponent_name}</Link> on{" "}
          {fmtDate(first.date)}. {matches.length === 1 && "This is the only fixture on record for the season."}
        </p>
      )}
      {scorer && (
        <p>
          <Link href={playerHref(scorer.id)}>{scorer.name}</Link> scored {scorer.goals} of the side’s {scorer.total}{" "}
          goals.{scorer.recorded < scorer.total && ` Scoring records cover ${scorer.recorded} of those goals.`}
        </p>
      )}
      {awards.length > 0 && (
        <p className="annual-honours">
          Cup honours ·{" "}
          {awards.map((m, i) => (
            <span key={m.id}>
              {i > 0 && " · "}
              <Link href={matchHref(m.id)}>{m.competition_name}</Link>
            </span>
          ))}
        </p>
      )}
      {managers.size > 0 && (
        <p className="annual-managers">
          {managers.size === 1 ? "Manager" : "Managers"} ·{" "}
          {[...managers].map(([id, name], i) => (
            <span key={id}>
              {i > 0 && " · "}
              <Link href={`/manager/${id}`}>{name}</Link>
            </span>
          ))}
        </p>
      )}
    </>
  );
}

export function SeasonResults({
  matches,
  competitions,
}: {
  matches: MatchRow[];
  competitions: Map<string, MatchRow[]>;
}) {
  const wembley = matches[0].season === "1967-68";
  const run = [...competitions.values()]
    .filter((rows) => rows[0].competition_type !== "league" && rows.length > 1)
    .sort((a, b) => b.length - a.length)[0];
  const rows = wembley ? matches.filter((m) => m.competition_id === "european-cup") : (run ?? matches.slice(-8));
  return (
    <section className="annual annual-results">
      <h2>
        {wembley
          ? "Road to Wembley"
          : run
            ? run[0].competition_name
            : rows.length === matches.length
              ? "Results"
              : "Last eight results"}
      </h2>
      <p>
        {wembley ? "European Cup · " : ""}
        {clubName(rows[0].date)}’s score first
      </p>
      {rows.map((m) => (
        <Link key={m.id} href={matchHref(m.id)}>
          <time dateTime={m.date}>{fmtDate(m.date)}</time>
          <span>
            {wembley && m.round === "Final" ? "Final · Benfica" : m.opponent_name}{" "}
            {scoreNote([m.pen_gf, m.pen_ga], !!m.aet)}
          </span>
          <span>{m.venue}</span>
          <strong className={m.result === "L" ? "text-loss" : m.result === "D" ? "text-draw" : "text-win"}>
            {m.gf}–{m.ga}
          </strong>
        </Link>
      ))}
    </section>
  );
}
