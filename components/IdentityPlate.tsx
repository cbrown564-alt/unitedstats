import Link from "next/link";
import { GoalDiff } from "./GoalDiff";
import type { ReactNode } from "react";
import type { ManagerRecord, MatchRow, OpponentRecord, Record_ } from "@/lib/queries";
import { clubName, fmtDate, fmtNum, homeAwayLabel, pct, scoreNote } from "@/lib/format";
import { matchHref, seasonHref, playerHref } from "@/lib/publishedHref";
import { AnnualPortrait } from "./AnnualPortrait";
import { EditionLine } from "./Annual";

type RecordLine = { label: string; record: Record_; href?: string };

export function ResultsTable({ title, rows, total }: { title: string; rows: RecordLine[]; total?: Record_ }) {
  const lines = rows.filter((row) => row.record.p);
  if (total) lines.push({ label: "Total", record: total });
  return (
    <section className="annual annual-ledger">
      <h2>{title}</h2>
      <table>
        <thead>
          <tr>
            {["Record", "P", "W", "D", "L", "F", "A"].map((label) => (
              <th scope="col" key={label}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lines.map(({ label, record: r, href }) => (
            <tr key={label}>
              <th scope="row">{href ? <Link href={href}>{label}</Link> : label}</th>
              <td>{fmtNum(r.p)}</td>
              <td>{fmtNum(r.w)}</td>
              <td className="text-draw">{fmtNum(r.d)}</td>
              <td className="text-loss">{fmtNum(r.l)}</td>
              <td>{fmtNum(r.gf)}</td>
              <td>{fmtNum(r.ga)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {total && (
        <p className="ledger-note">
          {pct(total.w, total.p)} won · Goal difference <GoalDiff gf={total.gf} ga={total.ga} inline />
        </p>
      )}
    </section>
  );
}

type Spell = { date_from: string; date_to: string | null };
export function ManagerProfile({
  manager: m,
  tenures,
  matches,
  major,
  minor,
  highlight,
}: {
  manager: ManagerRecord;
  tenures: Spell[];
  matches: MatchRow[];
  major: number;
  minor: number;
  highlight?: ReactNode;
}) {
  const first = matches.at(-1);
  const latest = matches[0];
  const busby = m.id === "matt-busby";
  return (
    <header className="annual">
      <EditionLine path={`/manager/${m.id}`} title={`${m.name} — Manchester United record`}>
        {[m.role || "Manager", m.nationality].filter(Boolean).join(" · ")}
      </EditionLine>
      <div className="annual-profile">
        <AnnualPortrait kind="manager" id={m.id} name={m.name} />
        <div className="annual-copy">
          <h1>{m.name}</h1>
          <p className="annual-totals">
            {fmtNum(m.p)} {m.p === 1 ? "match" : "matches"}{" "}
            {major > 0 && (
              <>
                <span> · </span>
                <b>
                  {major} major {major === 1 ? "honour" : "honours"}
                </b>
              </>
            )}
          </p>
          {busby ? (
            <>
              <p>
                Twenty years separated Busby’s first FA Cup win,{" "}
                <Link href={matchHref("1948-04-24-blackpool-n")}>
                  <span className="whitespace-nowrap">4–2</span> against Blackpool
                </Link>
                , and the night United became champions of Europe.
              </p>
              <p>
                Ten years after Munich, he took United back to Wembley.{" "}
                <Link href={playerHref("george-best")}>George Best</Link> put them ahead in extra time against{" "}
                <Link href="/opponent/benfica">Benfica</Link> in the{" "}
                <Link href={matchHref("1968-05-29-benfica-n")}>1968 European Cup final</Link>.
              </p>
            </>
          ) : (
            <>
              {first && (
                <p>
                  The first recorded match in charge was against{" "}
                  <Link href={matchHref(first.id)}>{first.opponent_name}</Link> on {fmtDate(first.date)}.
                  {latest.id !== first.id && (
                    <>
                      {" "}
                      The latest was against <Link href={matchHref(latest.id)}>{latest.opponent_name}</Link> on{" "}
                      {fmtDate(latest.date)}.
                    </>
                  )}
                </p>
              )}
              {highlight}
            </>
          )}
        </div>
        {tenures.length > 0 && (
          <aside className="annual-dates spell-list">
            <h2>In charge</h2>
            {tenures.map((spell, index) => {
              const games = matches.filter(
                (g) => g.date >= spell.date_from && (!spell.date_to || g.date <= spell.date_to),
              );
              return (
                <div key={spell.date_from}>
                  <small>
                    {tenures.length > 1 ? `Spell ${index + 1} · ` : ""}
                    {fmtNum(games.length)} {games.length === 1 ? "match" : "matches"}
                  </small>
                  <span className="archive-date">
                    {fmtDate(spell.date_from)} – {spell.date_to ? fmtDate(spell.date_to) : "present"}
                  </span>
                </div>
              );
            })}
          </aside>
        )}
      </div>
      <div className="annual-note">
        <div>
          <span>{pct(m.w, m.p)} won</span>
          <span>
            {fmtNum(m.gf)} goals for · {fmtNum(m.ga)} against
          </span>
          {minor > 0 && (
            <span>
              {minor} other {minor === 1 ? "honour" : "honours"}
            </span>
          )}
        </div>
        <Link href={`/matches?manager=${m.id}`}>All matches in The Form Book →</Link>
      </div>
    </header>
  );
}

export function OpponentProfile({
  opponent: o,
  matches,
  venues,
  highlight,
}: {
  opponent: OpponentRecord;
  matches: MatchRow[];
  venues: RecordLine[];
  highlight?: ReactNode;
}) {
  const first = matches.at(-1)!;
  const latest = matches[0];
  const benfica = o.id === "benfica";
  const start = first.date.slice(0, 4),
    end = latest.date.slice(0, 4);
  return (
    <header className="annual">
      <EditionLine path={`/opponent/${o.id}`} title={`Manchester United v ${o.name} — head to head`}>
        {["Head to head", o.country].filter(Boolean).join(" · ")} ·{" "}
        <span className="archive-date whitespace-nowrap">{start === end ? start : `${start}–${end}`}</span>
      </EditionLine>
      <div className="annual-season opponent-lead">
        <div className="annual-copy">
          <h1>
            {clubName(latest.date) === "Newton Heath" ? "Newton Heath" : "United"} v {benfica ? "Benfica" : o.name}
          </h1>
          {o.p > 1 && (
            <p className="annual-totals">
              {fmtNum(o.p)} meetings <span>·</span> {fmtNum(o.w)}&nbsp;won, {fmtNum(o.d)}&nbsp;drawn, {fmtNum(o.l)}
              &nbsp;lost
            </p>
          )}
          {benfica ? (
            <>
              <p>
                United took a{" "}
                <Link className="whitespace-nowrap" href={matchHref("1966-02-02-benfica-h")}>
                  3–2 lead
                </Link>{" "}
                to Lisbon in March 1966. <Link href={playerHref("george-best")}>George Best</Link> scored twice in the
                first thirteen minutes of a{" "}
                <Link className="whitespace-nowrap" href={matchHref("1966-03-09-benfica-a")}>
                  5–1 win
                </Link>
                .
              </p>
              <p>
                Two years later, <Link href="/manager/matt-busby">Matt Busby’s</Link> side met Benfica again, this time
                in the <Link href={matchHref("1968-05-29-benfica-n")}>European Cup final at Wembley</Link>.
              </p>
            </>
          ) : (
            <>
              <p>
                {o.p === 1 ? "The only recorded meeting" : "The first recorded meeting"} was{" "}
                <Link href={matchHref(first.id)}>on {fmtDate(first.date)}</Link> in the {first.competition_name}.
                {o.p > 1 && (
                  <>
                    {" "}
                    The latest was <Link href={matchHref(latest.id)}>on {fmtDate(latest.date)}</Link>.
                  </>
                )}
              </p>
              {highlight}
            </>
          )}
        </div>
        <aside>
          {o.p > 1 && <ResultsTable title="United’s record" rows={venues.length > 1 ? venues : []} total={o} />}
          <Link className="annual-more" href={`/matches?opponent=${o.id}`}>
            {o.p === 1 ? "This match" : `All ${fmtNum(o.p)} matches`} in The Form Book →
          </Link>
        </aside>
      </div>
    </header>
  );
}

export function MeetingList({ matches, recent = false }: { matches: MatchRow[]; recent?: boolean }) {
  return (
    <section className="annual meeting-list">
      <h2>{recent ? "Last eight meetings" : matches.length === 1 ? "The meeting" : "Every meeting"}</h2>
      <p>United’s score first · {matches.length === 1 ? "Competitive record" : "Newest first"}</p>
      <ol>
        {matches.map((m) => (
          <li key={m.id}>
            <Link className="meeting-report" href={matchHref(m.id)}>
              <time dateTime={m.date}>{fmtDate(m.date)}</time>
              <span>
                {m.competition_name}
                {m.round && <small> · {m.round}</small>}
              </span>
              <span>{homeAwayLabel(m.venue)}</span>
              <strong className={m.result === "W" ? "text-win" : m.result === "D" ? "text-draw" : "text-loss"}>
                {m.gf}–{m.ga} <small>{scoreNote([m.pen_gf, m.pen_ga], !!m.aet)}</small>
              </strong>
            </Link>
            <Link className="meeting-season" href={seasonHref(m.season)}>
              {m.season.replace("-", "–")}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
