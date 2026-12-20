import { isFullBuild, PREVIEW_STATIC_SAMPLE } from "./build-profile";

/**
 * Evenly sample a stable subset for preview SSG. Full builds return every id.
 *
 * Pages that use this must also set `export const dynamicParams = false` (a Next
 * route-segment literal — it cannot be computed). Preview builds prerender only a
 * sample, so non-sampled ids 404; full builds prerender every id, so only
 * genuinely missing ids fall through to notFound().
 */
export function sampleStaticIds(ids: readonly string[]): string[] {
  if (isFullBuild() || ids.length <= PREVIEW_STATIC_SAMPLE) return [...ids];
  const step = Math.max(1, Math.floor(ids.length / PREVIEW_STATIC_SAMPLE));
  // Keep the front page and its links navigable even in the sampled preview.
  const out = [
    "george-best",
    "bobby-charlton",
    "peter-schmeichel",
    "ryan-giggs",
    "wayne-rooney",
    "eric-cantona",
    "1967-68",
    "1968-05-29-benfica-n",
    "benfica",
    "liverpool",
  ].filter((id) => ids.includes(id));
  for (
    let i = 0;
    i < ids.length && out.length < PREVIEW_STATIC_SAMPLE;
    i += step
  ) {
    if (!out.includes(ids[i]!)) out.push(ids[i]!);
  }
  return out;
}
