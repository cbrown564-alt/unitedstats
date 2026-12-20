export function ResultBadge({ result, outcome }: { result: string; outcome?: string }) {
  const r = outcome ?? result;
  const color =
    r === "W" ? "bg-win"
    : r === "L" ? "bg-loss"
    : "bg-draw";
  return (
    <span
      className={`inline-flex items-center justify-center w-6 h-6 text-white text-xs font-bold ${color}`}
    >
      {r}
    </span>
  );
}
