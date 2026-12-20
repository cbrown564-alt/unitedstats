import { fmtDate, fmtNum, pct } from "@/lib/format";
import type { ManagerRecord } from "@/lib/queries";
import { HonoursBadge } from "./HonoursBadge";

export function IndexRow({ manager: m, honours, spells }: { manager: ManagerRecord; honours: number; spells: number }) {
  const dates = [m.first, m.last === m.first ? null : m.last]
    .filter((date): date is string => !!date)
    .map(fmtDate)
    .join(" – ");
  return (
    <tr>
      <th scope="row">
        <a href={`/manager/${m.id}`}>{m.name}</a>
        <small>{[m.role, spells > 1 ? `${spells} spells` : null, m.nationality].filter(Boolean).join(" · ")}</small>
        <small className="compact-facts">{dates}</small>
        <small className="compact-facts">
          {pct(m.w, m.p)} won
          {honours > 0 && (
            <>
              {" "}
              · <HonoursBadge count={honours} />
            </>
          )}
        </small>
      </th>
      <td className="wide-facts">{dates}</td>
      <td>{fmtNum(m.p)}</td>
      <td>{fmtNum(m.w)}</td>
      <td className="text-draw">{fmtNum(m.d)}</td>
      <td className="text-loss">{fmtNum(m.l)}</td>
      <td className="wide-facts">{pct(m.w, m.p)}</td>
      <td className="wide-facts">{honours || "–"}</td>
    </tr>
  );
}
