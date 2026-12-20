// Rounded percentages should never imply that a partial archive is complete or empty.
export function coverageNumber(fraction: number) {
  if (fraction > 0 && fraction < 0.005) return "<1";
  if (fraction >= 0.995 && fraction < 1) return ">99";
  return String(Math.round(fraction * 100));
}

export function coveragePercent(count: number, total: number) {
  return total > 0 ? coverageNumber(count / total) + "%" : "—";
}
