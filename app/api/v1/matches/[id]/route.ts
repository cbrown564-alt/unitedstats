import { fixtureLinks } from "@/lib/fixtureLinks";
import { apiError, apiJson } from "@/lib/api";
import { allMatchIds, eloForMatch, eventsForMatch, lineupForMatch, matchById, sourcesForMatch } from "@/lib/queries";
import { sampleStaticIds } from "@/lib/static-build";

export const dynamic = "force-static";

export const dynamicParams = false;

export function generateStaticParams() {
  return sampleStaticIds(allMatchIds()).map((id) => ({ id }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const match = matchById(id);
  if (!match) return apiError(404, `no match with id "${id}"`);
  const events = eventsForMatch(id);
  return apiJson({
    match,
    events,
    continuations: fixtureLinks(match, events),
    lineup: lineupForMatch(id),
    elo: eloForMatch(id) ?? null,
    sources: sourcesForMatch(id),
  });
}
