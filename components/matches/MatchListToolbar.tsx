import { QueryLink } from "@/components/QueryLink";
import type { MatchSort } from "@/lib/matchFilterFromUrl";

const orders: [MatchSort, string][] = [
  ["date-desc", "Newest"],
  ["date-asc", "Oldest"],
  ["gd-desc", "Best margin"],
  ["gd-asc", "Worst margin"],
];

export function MatchListToolbar({
  sort,
  qs,
}: {
  sort: MatchSort;
  qs: (overrides: Record<string, string | undefined>) => string;
}) {
  return (
    <nav className="fb-order" aria-label="Sort matches">
      <span className="paper-label">Sort</span>
      {orders.map(([key, label]) => (
        <QueryLink
          key={key}
          scroll={false}
          aria-current={key === sort ? "true" : undefined}
          href={`/matches${qs({ sort: key, page: undefined })}`}
        >
          {label}
        </QueryLink>
      ))}
    </nav>
  );
}
