import type { Metadata } from "@/src/rt/metadata";
import { sitemapMatchIds } from "@/lib/discovery";
import { MatchesCatalogProvider } from "@/components/matches/MatchesCatalogContext";
import { MatchesPageClient } from "@/components/matches/MatchesPageClient";
import { buildMatchesPageView } from "@/lib/buildMatchesPageView";
import { listSeo, seoMetadata } from "@/lib/seo";

export const metadata: Metadata = seoMetadata(listSeo.matches.title, listSeo.matches.description);

export default function MatchesPage() {
  const defaultView = buildMatchesPageView({});

  return (
    <MatchesCatalogProvider>
      <MatchesPageClient defaultView={defaultView} published={sitemapMatchIds()} />
    </MatchesCatalogProvider>
  );
}
