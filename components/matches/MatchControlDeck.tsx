import type { ReactNode } from "react";
import { SearchCommand } from "@/components/SearchCommand";
import { MatchFilterCollapse } from "./MatchFilterCollapse";
import type { MatchPageView } from "@/lib/matchPageView";
import { QueryLink } from "../QueryLink";
import { queryString } from "@/lib/url";

export function MatchControlDeck({ view, children }: { view: MatchPageView; children: ReactNode }) {
  const { params, chips } = view;
  return (
    <section className="fb-controls" aria-label="Narrow the match archive">
      <SearchCommand
        key={JSON.stringify(params)}
        forMatches
        fullWidth
        autoFocusKey={false}
        placeholder="Team, player or season"
      />
      <MatchFilterCollapse {...view} />
      {children}
      {chips.length > 0 && (
        <div className="fb-selection">
          {chips.map((chip) => (
            <QueryLink
              key={chip.key}
              scroll={false}
              aria-label={`Remove ${chip.label}`}
              href={`/matches${queryString({ ...params, [chip.key]: undefined, page: undefined })}`}
            >
              {chip.key === "season" ? chip.label.replace("-", "–") : chip.label} <span aria-hidden>×</span>
            </QueryLink>
          ))}
          <QueryLink href="/matches">Reset</QueryLink>
        </div>
      )}
    </section>
  );
}
