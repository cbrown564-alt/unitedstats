import { fmtDate } from "@/lib/format";
import type { LongestStreakKind } from "@/lib/trails";

export interface Run {
  n: number;
  label: string;
  tone: string;
  from: string;
  to: string;
  kind: LongestStreakKind;
  results: ("W" | "D" | "L")[];
}

const RESULT_CELL: Record<"W" | "D" | "L", string> = {
  W: "bg-win",
  D: "bg-draw",
  L: "bg-loss",
};

export function RunCallouts({ runs }: { runs: Run[] }) {
  return (
    <ul>
      {runs.map((run) => (
        <li key={run.kind} className="border-t border-line py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <strong className={run.tone}>
              {run.n} {run.label}
            </strong>
            <span className="text-sm text-ink-dim">
              {fmtDate(run.from)} – {fmtDate(run.to)}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-0.5" role="img" aria-label={run.results.join(", ")}>
            {run.results.map((result, i) => (
              <span key={i} className={`text-center font-mono text-xs leading-5 w-5 text-white ${RESULT_CELL[result]}`}>
                {result}
              </span>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
