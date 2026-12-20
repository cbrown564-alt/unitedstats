"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MatchesPageBody } from "@/components/matches/MatchesPageBody";
import {
  useMatchesCatalog,
  useMatchesCatalogFailed,
} from "@/components/matches/MatchesCatalogContext";
import { buildMatchesPageViewFromCatalog } from "@/lib/matches/buildCatalogView";
import type { MatchPageView } from "@/lib/matchPageView";

function MatchesQueryReader({ onQuery }: { onQuery: (query: string) => void }) {
  const query = useSearchParams().toString();
  useEffect(() => {
    onQuery(query);
  }, [query, onQuery]);
  return null;
}

export function MatchesPageClient({
  defaultView,
  published,
}: {
  defaultView: MatchPageView;
  published: string[];
}) {
  const [query, setQuery] = useState("");
  const catalog = useMatchesCatalog();
  const failed = useMatchesCatalogFailed();
  const params = useMemo(
    () => Object.fromEntries(new URLSearchParams(query)),
    [query],
  );
  const view = useMemo(
    () =>
      catalog ? buildMatchesPageViewFromCatalog(params, catalog) : defaultView,
    [catalog, params, defaultView],
  );

  return (
    <>
      {/* Only URL reading requires a client-rendered fallback. Keep the archive
          HTML in place through hydration instead of replacing the whole page. */}
      <Suspense fallback={null}>
        <MatchesQueryReader onQuery={setQuery} />
      </Suspense>
      {failed && (
        <p role="alert" className="py-5">
          The fixture archive could not load.{" "}
          <button
            className="underline"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
        </p>
      )}
      {query && !catalog ? (
        !failed && <p role="status">Finding matching fixtures…</p>
      ) : (
        <MatchesPageBody view={view} published={published} />
      )}
    </>
  );
}
