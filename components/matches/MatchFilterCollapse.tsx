"use client";

import { useState } from "react";
import { MatchFilterBarWithCounts } from "@/components/MatchFilterBarWithCounts";
import type { MatchPageView } from "@/lib/matchPageView";

export function MatchFilterCollapse({ params, chips, total, matchHref, seasons, decades }: MatchPageView) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className="fb-tools"
        type="button"
        aria-expanded={open}
        aria-controls="match-filters"
        onClick={() => setOpen(!open)}
      >
        Filters{chips.length > 0 && ` (${chips.length})`}
      </button>
      <div id="match-filters" hidden={!open}>
        {open && (
          <MatchFilterBarWithCounts
            embedded
            params={params}
            chips={chips}
            total={total}
            matchHref={matchHref}
            seasons={seasons}
            decadeBuckets={decades}
          />
        )}
      </div>
    </>
  );
}
