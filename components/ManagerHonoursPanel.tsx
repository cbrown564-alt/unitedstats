import Link from "next/link";
import type { TrophyHaul } from "@/lib/compare";
import { matchHref, seasonHref } from "@/lib/publishedHref";

export function ManagerHonoursPanel({ haul }: { haul: TrophyHaul }) {
  const groups = new Map<string, NonNullable<TrophyHaul["entries"]>>();
  for (const entry of haul.entries ?? []) {
    const list = groups.get(entry.competition) ?? [];
    list.push(entry);
    groups.set(entry.competition, list);
  }
  return (
    <section className="annual annual-honours-list">
      <h2>Major honours</h2>
      <dl>
        {[...groups].map(([name, entries]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              {entries.map((entry) => (
                <Link
                  key={entry.href}
                  href={
                    entry.cat === "league" ? seasonHref(entry.season) : matchHref(entry.href.slice("/match/".length))
                  }
                >
                  {entry.season.replace("-", "–")}
                </Link>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
