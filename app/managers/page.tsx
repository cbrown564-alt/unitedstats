import { allManagerTenures, managersIndex, managerHonours } from "@/lib/queries";
import { groupManagersByEra } from "@/lib/managerEras";
import { ManagerTimeline } from "@/components/charts/ManagerTimeline";
import { IndexRow } from "@/components/IndexRow";
import { ArchiveIndex } from "@/components/ArchiveIndex";
import { fmtNum } from "@/lib/format";
import { listSeo, seoMetadata } from "@/lib/seo";
import { JumpRail } from "@/components/JumpRail";

export const metadata = seoMetadata(listSeo.managers.title, listSeo.managers.description);

export default function ManagersPage() {
  const managers = managersIndex().filter((m) => m.p > 0);
  const eras = groupManagersByEra(managers);
  const honours = new Map<string, number>();
  for (const h of managerHonours()) honours.set(h.manager_id, (honours.get(h.manager_id) ?? 0) + h.n);
  const tenures = allManagerTenures();
  const leaders = [...managers].sort((a, b) => b.p - a.p).slice(0, 4);
  const chips = eras.map(({ era, p }) => ({
    key: era.key,
    label: era.label,
    anchor: era.key,
    n: p,
    seasons: [era.key],
  }));
  return (
    <div className="register">
      <ArchiveIndex
        title="Managers"
        count={`In charge · ${managers.length} managers`}
        portrait={{ kind: "manager", id: "matt-busby", name: "Sir Matt Busby" }}
        heading="Most matches"
        entries={leaders.map((m) => ({ name: m.name, href: `/manager/${m.id}`, value: fmtNum(m.p) }))}
      >
        <a href="/manager/matt-busby">Matt Busby</a> took United to their first European Cup in{" "}
        <a href="/seasons/1967-68">1968</a>. Thirty-one years later, <a href="/manager/alex-ferguson">Alex Ferguson</a>{" "}
        won the second with two goals in stoppage time in <a href="/seasons/1998-99">Barcelona</a>.
      </ArchiveIndex>
      <JumpRail chips={chips} label="Jump to an era" idPrefix="era" sticky />
      <p className="register-key">
        In order of first match. Dates run from the first to the last recorded match, including separate spells. Honours
        include shared Shields.
      </p>
      {eras.map(({ era, managers: group, p }) => (
        <section className="register-group" id={`era-${era.key}`} key={era.key}>
          <div className="register-heading">
            <h2>{era.label}</h2>
            <span>{fmtNum(p)} matches</span>
          </div>
          <table className="register-table manager-list">
            <caption className="sr-only">{era.label} · all competitions</caption>
            <thead>
              <tr>
                <th className="col-name" scope="col">
                  Manager
                </th>
                <th className="wide-facts" scope="col">
                  First and last matches
                </th>
                {["P", "W", "D", "L"].map((label) => (
                  <th key={label} scope="col">
                    {label}
                  </th>
                ))}
                <th className="wide-facts" scope="col">
                  Won
                </th>
                <th className="wide-facts" scope="col">
                  Honours
                </th>
              </tr>
            </thead>
            <tbody>
              {group.map((m) => (
                <IndexRow
                  key={m.id}
                  manager={m}
                  honours={honours.get(m.id) ?? 0}
                  spells={tenures.filter((t) => t.manager_id === m.id).length}
                />
              ))}
            </tbody>
          </table>
        </section>
      ))}
      <details className="paper-disclosure">
        <summary>Manager tenures and records</summary>
        <ManagerTimeline managers={managers} />
      </details>
    </div>
  );
}
