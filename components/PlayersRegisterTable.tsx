"use client";

import { QueryLink } from "./QueryLink";
import type { SortDirection } from "./DataTable";
import { PositionTag } from "./PositionTag";
import { fmtNum, playerCareerSpan } from "@/lib/format";
import type { PlayerTotals } from "@/lib/queries";

const columns = {
  name: "Player",
  shirt: "No.",
  span: "Career",
  starts: "Starts",
  apps: "Apps",
  goals: "Goals",
  assists: "Assists",
};
type SortKey = keyof typeof columns;

export function recordedAssists(p: PlayerTotals) {
  const last = p.last_year ?? (p.last_date ? Number(p.last_date.slice(0, 4)) : null);
  return last != null && last < 1987 ? null : p.assists;
}

export function playerStarts(p: PlayerTotals) {
  return p.record_starts == null && !p.lineup_apps ? null : p.starts;
}

export function PlayersRegisterTable({
  visiblePlayers,
  sortKey,
  sortDirection,
  sortHref,
}: {
  visiblePlayers: PlayerTotals[];
  sortKey: SortKey;
  sortDirection: SortDirection;
  sortHref: (key: SortKey, direction: SortDirection) => string;
}) {
  const direction = (key: SortKey) =>
    key === sortKey
      ? sortDirection === "asc"
        ? "desc"
        : "asc"
      : ["name", "shirt", "span"].includes(key)
        ? "asc"
        : "desc";
  const keys = Object.keys(columns) as SortKey[];
  return (
    <>
      <nav className="register-sort" aria-label="Sort players">
        <span>Also sort by</span>
        {keys
          .filter((key) => ["shirt", "span", "starts"].includes(key))
          .map((key) => (
            <QueryLink
              key={key}
              scroll={false}
              href={sortHref(key, direction(key))}
              aria-current={sortKey === key ? "true" : undefined}
            >
              {key === "shirt" ? "Shirt" : columns[key]}
              {sortKey === key && (sortDirection === "asc" ? " ↑" : " ↓")}
            </QueryLink>
          ))}
      </nav>
      <table className="register-table player-list">
        <caption className="sr-only">Manchester United player totals</caption>
        <thead>
          <tr>
            <th scope="col">#</th>
            {keys.map((key) => (
              <th
                key={key}
                scope="col"
                className={`col-${key}`}
                aria-sort={sortKey === key ? (sortDirection === "asc" ? "ascending" : "descending") : undefined}
              >
                <QueryLink href={sortHref(key, direction(key))} scroll={false}>
                  {columns[key]}
                  {key === sortKey && (sortDirection === "asc" ? " ↑" : " ↓")}
                </QueryLink>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visiblePlayers.map((p, i) => {
            const career = playerCareerSpan(p);
            const assists = recordedAssists(p);
            const starts = playerStarts(p);
            return (
              <tr key={p.player_id}>
                <td>{i + 1}</td>
                <th scope="row" className="col-name">
                  <a href={`/player/${p.player_id}`}>
                    {p.name} <PositionTag bucket={p.position_bucket} title={p.position_label} />
                    <small>
                      {[
                        career,
                        p.primary_shirt != null ? `No. ${p.primary_shirt}` : null,
                        sortKey === "starts" ? `${fmtNum(starts)} starts` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  </a>
                </th>
                <td className="col-shirt">{p.primary_shirt ?? "–"}</td>
                <td className="col-span">{career ?? "–"}</td>
                <td className="col-starts">{fmtNum(starts)}</td>
                <td>{fmtNum(p.apps)}</td>
                <td>{fmtNum(p.goals)}</td>
                <td>{fmtNum(assists)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
