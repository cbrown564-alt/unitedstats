import { shapedAnswers, type ShapedAnswer } from "./intent";
import { POPULAR_SEARCHES, MOBILE_SEARCH_SUGGESTIONS, RESHAPE_PROMPTS } from "./examples";
import { fold } from "./fold";
import { recordAnswers } from "./recordAnswers";
import { getDb } from "../db";
import { allIndexRows, type IndexRow } from "./resolve";

interface SearchDateHit {
  id: string;
  opponent_name: string;
  opponent_id?: string;
  venue?: string;
  gf: number;
  ga: number;
}

/** Build-time search dump: entity rows plus an exact-date → match map. */
export interface SearchIndex {
  rows: IndexRow[];
  answers?: Record<string, ShapedAnswer[]>;
  dates: Record<string, SearchDateHit[]>;
}

export function buildSearchIndex(): SearchIndex {
  const rows = allIndexRows();
  const dates: Record<string, SearchDateHit[]> = {};
  const matches = getDb()
    .prepare("SELECT id, date, opponent_name, opponent_id, venue, gf, ga FROM matches")
    .all() as (SearchDateHit & { date: string })[];
  for (const match of matches) {
    const list = dates[match.date] ?? [];
    list.push({
      id: match.id,
      opponent_name: match.opponent_name,
      opponent_id: match.opponent_id,
      venue: match.venue,
      gf: match.gf,
      ga: match.ga,
    });
    dates[match.date] = list;
  }
  const answers: Record<string, ShapedAnswer[]> = {};
  const prompts = new Set([...POPULAR_SEARCHES.map(p => p.q), ...MOBILE_SEARCH_SUGGESTIONS.map(p => p.q), ...RESHAPE_PROMPTS]);
  for (const q of prompts) {
    if (q === "1998-99" || q === "late goals under Ferguson") continue;
    const result = recordAnswers(q, { rows, dates });
    answers[fold(q)] = result.length ? result : shapedAnswers(q);
  }
  return { rows, dates, answers };
}
