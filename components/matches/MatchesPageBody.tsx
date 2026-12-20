import { FixtureLedger } from "@/components/FixtureLedger";
import { MatchControlDeck } from "@/components/matches/MatchControlDeck";
import { MatchListToolbar } from "@/components/matches/MatchListToolbar";
import { MatchSliceHero } from "@/components/matches/MatchSliceHero";
import { QueryLink } from "@/components/QueryLink";
import { Pager } from "@/components/Pager";
import { fmtDate, fmtNum, scoreNote } from "@/lib/format";
import type { MatchPageView } from "@/lib/matchPageView";
import { queryString } from "@/lib/url";
import { recordHref } from "@/lib/recordHref";

export function MatchesPageBody({ view, published }: { view: MatchPageView; published: string[] }) {
  const { params, rows, total, page, pages, summary, formBook } = view;
  const qs = (overrides: Record<string, string | undefined>) => queryString({ ...params, ...overrides });
  const dates = rows.map((m) => m.date).sort();
  const range = dates.length ? [...new Set([dates[0], dates[dates.length - 1]])].map(fmtDate).join(" – ") : "";
  const paths = new Set(published);
  const hrefForMatch = (id: string) => (paths.has(id) ? `/match/${id}` : recordHref("match", id));
  const results = [
    ["W", "won", summary.w],
    ["D", "drawn", summary.d],
    ["L", "lost", summary.l],
  ] as const;
  return (
    <div className="fb-sheet">
      <header className="fb-banner">
        <span className="fb-folio paper-label">
          Manchester United
          <br />
          Results since 1886
        </span>
        <h1>The Form Book</h1>
        <span className="fb-issue paper-label">
          Match archive
          <br />
          {pages > 1 && page <= pages ? `Page ${page} of ${pages}` : "Results supplement"}
        </span>
      </header>
      <MatchControlDeck view={view}>
        <MatchListToolbar sort={view.sort} qs={qs} />
      </MatchControlDeck>
      <div className="fb-tally" aria-live="polite">
        <strong>
          {fmtNum(total)} {total === 1 ? "match" : "matches"}
        </strong>
        <span>
          {results.map(([key, label, n]) =>
            n > 0 ? (
              <QueryLink
                key={key}
                scroll={false}
                title={params.result === key ? "Clear result filter" : `Show only matches ${label}`}
                aria-current={params.result === key ? "true" : undefined}
                href={`/matches${qs({ result: params.result === key ? undefined : key, page: undefined })}`}
              >
                {fmtNum(n)} {label}
              </QueryLink>
            ) : (
              <span key={key}>0 {label}</span>
            ),
          )}
        </span>
        <small>
          United’s score first · H home · A away · N neutral
          {formBook && total > 1 && rows.length > 1 && (
            <a id="record-link" href="#selection-record">
              Figures ↓
            </a>
          )}
        </small>
      </div>
      {rows.length ? (
        <div className="book-grid">
          <section>
            <div className="fb-strip">
              <h2>Results</h2>
              <span>{range}</span>
            </div>
            <FixtureLedger
              rows={rows}
              hrefForMatch={hrefForMatch}
              chronological={view.chronological}
              badges={view.eventBadges}
            />
            <Pager
              className="pager"
              queryOnly
              page={page}
              pages={pages}
              labels={["← Previous", "Next →"]}
              hrefFor={(p) => `/matches${qs({ page: String(p) })}`}
            />
            <p className="note">
              Shoot-outs are shown separately and do not change the match result. A dash marks an unknown crowd.
            </p>
            {total > 1 && (
              <details className="paper-disclosure">
                <summary>Summary and trends</summary>
                <MatchSliceHero {...view} />
              </details>
            )}
          </section>
          <aside aria-label="Form and records">
            <div className="fb-page-form">
              <div className="fb-strip">
                <h2>Form</h2>
                <span>On this page</span>
              </div>
              <div className="fb-run">
                {rows.map((m) => {
                  const note = scoreNote([m.pen_gf, m.pen_ga], !!m.aet);
                  const label = `${fmtDate(m.date)} · ${m.opponent_name} (${m.venue}) · ${m.gf}–${m.ga} ${note}`.trim();
                  return (
                    <a
                      key={m.id}
                      className={`fb-stamp ${m.result}`}
                      href={hrefForMatch(m.id)}
                      title={label}
                      aria-label={`${m.result} · ${label}`}
                    >
                      {m.result}
                    </a>
                  );
                })}
              </div>
              <p className="note">In fixture order. Each letter opens a match.</p>
            </div>
            {formBook && total > 1 && (
              <div className="fb-statistics" id="selection-record">
                <h2>By ground</h2>
                <table aria-label="Record for all selected fixtures">
                  <thead>
                    <tr>
                      {["Venue", "P", "W", "D", "L", "F", "A"].map((h) => (
                        <th scope="col" key={h}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[...formBook.venues.filter((v) => v.record.p), { name: "Total", record: summary }].map(
                      ({ name, record: r }) => (
                        <tr key={name}>
                          <th scope="row">
                            {name !== "Total" && !params.venue ? (
                              <QueryLink
                                href={`/matches${qs({ venue: name === "Home" ? "H" : name === "Away" ? "A" : "N", page: undefined })}`}
                              >
                                {name}
                              </QueryLink>
                            ) : (
                              name
                            )}
                          </th>
                          {[r.p, r.w, r.d, r.l, r.gf, r.ga].map((n, i) => (
                            <td key={i}>{fmtNum(n)}</td>
                          ))}
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>
                {formBook.scorers.length > 0 && (
                  <>
                    <h2>Leading scorers</h2>
                    {formBook.scorers.map((s) => (
                      <a className="fb-leader" key={s.id} href={recordHref("player", s.id)}>
                        <span>{s.name}</span>
                        <i />
                        <b>{s.goals}</b>
                      </a>
                    ))}
                  </>
                )}
                <p className="note">
                  Figures cover all {fmtNum(total)} selected matches.{" "}
                  {formBook.scorers.length > 0
                    ? "Only recorded United goals count. Own goals excluded."
                    : summary.gf
                      ? "No named United scorers on record."
                      : "United scored no goals."}{" "}
                  <a className="underline" href="/data">
                    Coverage
                  </a>
                </p>
              </div>
            )}
          </aside>
        </div>
      ) : (
        <div className="fb-empty">
          <h2>{total ? "That page is outside this selection" : "No matches found"}</h2>
          {total ? (
            <QueryLink href={`/matches${qs({ page: undefined })}`}>Go to the first page →</QueryLink>
          ) : (
            <>
              <p>Remove a filter above or start again with the full archive.</p>
              <QueryLink href="/matches">Clear filters →</QueryLink>
            </>
          )}
        </div>
      )}
    </div>
  );
}
