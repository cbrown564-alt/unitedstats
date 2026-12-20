"use client";

import { useSyncExternalStore } from "react";
import { subscribeLocation } from "@/src/rt/nav";
import { QueryLink as Link } from "@/components/QueryLink";
import { PlayerGreatnessMap } from "@/components/charts/PlayerGreatnessMap";
import { fold } from "@/lib/search/fold";
import { PlayersRegisterTable, recordedAssists, playerStarts } from "@/components/PlayersRegisterTable";
import { CoverageNote } from "@/components/CoverageNote";
import { fmtNum } from "@/lib/format";
import type { PlayerTotals } from "@/lib/queries";
import type { SortDirection } from "@/components/DataTable";

const readQuery = () => window.location.search;
const serverQuery = () => "";
type PlayerSortKey = "name" | "shirt" | "apps" | "starts" | "goals" | "assists" | "span";

const DEFAULT_PLAYER_SORT: PlayerSortKey = "goals";

const PLAYER_SORT_DEFAULTS: Record<PlayerSortKey, SortDirection> = {
  name: "asc",
  shirt: "asc",
  apps: "desc",
  starts: "desc",
  goals: "desc",
  assists: "desc",
  span: "asc",
};

function parsePlayerSort(value: string | undefined): PlayerSortKey {
  return value && Object.hasOwn(PLAYER_SORT_DEFAULTS, value) ? (value as PlayerSortKey) : DEFAULT_PLAYER_SORT;
}

function firstYearForPlayer(p: PlayerTotals): number | null {
  return p.first_year ?? (p.first_date ? Number(p.first_date.slice(0, 4)) : null);
}

function compareText(a: string, b: string, direction: SortDirection): number {
  const result = a.localeCompare(b, "en-GB", { sensitivity: "base" });
  return direction === "asc" ? result : -result;
}

function compareNumber(a: number | null | undefined, b: number | null | undefined, direction: SortDirection): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  return direction === "asc" ? a - b : b - a;
}

function comparePlayers(a: PlayerTotals, b: PlayerTotals, key: PlayerSortKey, direction: SortDirection): number {
  const primary =
    key === "name"
      ? compareText(a.name, b.name, direction)
      : key === "shirt"
        ? compareNumber(a.primary_shirt, b.primary_shirt, direction)
        : key === "apps"
          ? compareNumber(a.apps, b.apps, direction)
          : key === "starts"
            ? compareNumber(playerStarts(a), playerStarts(b), direction)
            : key === "assists"
              ? compareNumber(recordedAssists(a), recordedAssists(b), direction)
              : key === "span"
                ? compareNumber(firstYearForPlayer(a), firstYearForPlayer(b), direction)
                : compareNumber(a.goals, b.goals, direction);

  return (
    primary ||
    compareNumber(a.goals, b.goals, "desc") ||
    compareNumber(a.apps, b.apps, "desc") ||
    compareText(a.name, b.name, "asc")
  );
}

function searchName(name: string) {
  return fold(name.toLowerCase().replaceAll("æ", "ae").replaceAll("ø", "o")).replaceAll(" ", "");
}

export function PlayersDirectory({ allPlayers }: { allPlayers: PlayerTotals[] }) {
  const query = useSyncExternalStore(subscribeLocation, readQuery, serverQuery);
  const sp = Object.fromEntries(new URLSearchParams(query));
  const rawQuery = (sp.q ?? "").trim();
  const q = searchName(rawQuery);
  const sortKey = parsePlayerSort(sp.sort);
  const sortDirection: SortDirection = sp.dir === "asc" || sp.dir === "desc" ? sp.dir : PLAYER_SORT_DEFAULTS[sortKey];

  const filteredPlayers = rawQuery ? allPlayers.filter((p) => q && searchName(p.name).includes(q)) : allPlayers;
  const players = [...filteredPlayers].sort((a, b) => comparePlayers(a, b, sortKey, sortDirection));
  const REGISTER_LIMIT = 50;
  const showAll = sp.all === "1";
  const visiblePlayers = showAll ? players : players.slice(0, REGISTER_LIMIT);
  const truncated = players.length > visiblePlayers.length;

  function sortHref(nextSortKey: string, nextDirection: SortDirection) {
    const params = new URLSearchParams();
    if (rawQuery) params.set("q", rawQuery);
    params.set("sort", nextSortKey);
    params.set("dir", nextDirection);
    return `/players?${params.toString()}`;
  }

  function disclosureHref(all: boolean) {
    const params = new URLSearchParams();
    if (rawQuery) params.set("q", rawQuery);
    params.set("sort", sortKey);
    params.set("dir", sortDirection);
    if (all) params.set("all", "1");
    return `/players?${params.toString()}`;
  }

  return (
    <>
      <section aria-label="Player register">
        <div className="register-tools">
          <form action="/players">
            <input type="hidden" name="sort" value={sortKey} />
            <input type="hidden" name="dir" value={sortDirection} />
            <input
              type="search"
              name="q"
              key={rawQuery}
              defaultValue={rawQuery}
              aria-label="Find a player"
              data-slash-search
              placeholder="Find a player"
            />
            <button type="submit">Search</button>
          </form>
          {rawQuery && <Link href={`/players?sort=${sortKey}&dir=${sortDirection}`}>Clear search</Link>}
          <span aria-live="polite">
            {fmtNum(visiblePlayers.length)} of {fmtNum(players.length)} {q ? "matching " : ""}
            {players.length === 1 ? "player" : "players"}
          </span>
        </div>
        <PlayersRegisterTable
          visiblePlayers={visiblePlayers}
          sortKey={sortKey}
          sortDirection={sortDirection}
          sortHref={sortHref}
        />
        {!players.length && (
          <p className="py-5">
            No players match your search.{" "}
            <Link className="underline" href="/players">
              Show all players
            </Link>
          </p>
        )}
        {(truncated || (showAll && players.length > REGISTER_LIMIT)) && (
          <Link className="annual-more" href={disclosureHref(truncated)} scroll={!truncated}>
            {truncated ? `Show all ${fmtNum(players.length)} players →` : `Show first ${REGISTER_LIMIT}`}
          </Link>
        )}
        <CoverageNote
          slice="competitive appearances and goals"
          coverage="Assists are recorded from 1987–88. Career totals can include games without recorded line-ups."
          evidenceHref="/data"
          evidenceLabel="Coverage details"
        />
      </section>
      <details className="paper-disclosure">
        <summary>Compare appearances and goals</summary>
        <PlayerGreatnessMap players={allPlayers} />
      </details>
    </>
  );
}
