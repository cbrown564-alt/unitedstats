// Two print treatments for the same ordered and filtered page of results.
function supplement({
  q,
  edition,
  reset,
  context,
  filters,
  list,
  offset,
  pagination,
}) {
  const page = list.slice(offset, offset + pageSize);
  const pink = edition === "pink";
  const range = page.length
    ? [page[0], page.at(-1)].sort((a, b) => a.date.localeCompare(b.date))
    : [];
  const period = [...new Set(range.map(date))].join(" – ");
  const active = ["q", "season", "cup", "venue", "result", "order"].filter(
    (k) => q.get(k),
  );
  const filtered = active
    .map(
      (k) =>
        ({
          venue: { H: "Home", A: "Away", N: "Neutral" }[q.get(k)],
          result: { W: "Won", D: "Drew", L: "Lost" }[q.get(k)],
          order: "Oldest first",
        })[k] || q.get(k),
    )
    .join(" · ");
  return `<div class="supplement ${edition}">
  <div class="sheet">
  <div class="banner">
    ${pink ? leatherBall : '<span class="folio label">Red Thread<br>Results &amp; records</span>'}
    <h1>${pink ? "Football Pink" : "The Form Book"}</h1>
    <span class="issue label">${pink ? "Final scores" : "Archive"}<br>Page ${Math.floor(offset / pageSize) + 1}</span>
  </div>
  ${context}
  <details class="tools" ${list.length ? "" : "open"}>
    <summary><span>${esc(filtered || "All fixtures since 1886")}</span><b>Search &amp; filter</b></summary>
    ${filters}
  </details>
  <div class="tally"><strong>${number(list.length)} ${list.length === 1 ? "match" : "matches"}</strong>
    <span>${["W", "D", "L"].map((r, i) => number(list.filter((m) => m.result === r).length) + " " + ["won", "drawn", "lost"][i]).join(" · ")}</span>
    <a href="${reset}">Reset</a></div>
  ${page.length ? (pink ? classified(page, period) : formBook(page, list, period)) + pagination : `<p class="empty">No matches found. <a href="${reset}">Clear filters</a></p>`}
  <p class="note">Results exclude shoot-outs. Penalty scores are shown separately. Scorers, goal times and crowds depend on the surviving record.</p>
  </div></div>`;
}

// Stitched leather ball with three curved panels in each section.
const leatherBall = `<svg class="ball" aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor">
<circle cx="50" cy="50" r="47" stroke-width="4"/>
<g transform="rotate(24 50 50)">
${[0, 120, 240]
  .map(
    (a) => `<g transform="rotate(${a} 50 50)">
<path stroke-width="3.2" d="M50 50 Q34 26 50 3 M60 44 Q46 22 62 5 M71 41 Q59 20 74 10 M82 40Q75 26 84 18"/>
<path fill="currentColor" stroke="none" d="M50 3Q37 23 45 41Q34 21 44 4ZM94 34Q87 29 90 24L97 43L83 40Z"/>
</g>`,
  )
  .join("")}
<path stroke-width="2" stroke-dasharray="2 3" d="M25 11Q19 27 32 53"/></g></svg>`;

function classified(page, period) {
  const game = (m) => {
    const united = m.date < "1902-04-26" ? "Newton Heath" : "Man United";
    const away = m.venue === "A";
    const left = away ? esc(m.opponent) : united;
    const right = away ? united : esc(m.opponent);
    const scorers = m.scorers.map(([i, time, extra, type]) => {
      const name =
        type === "og"
          ? "Own goal"
          : typeof i === "number"
            ? players[i].name
            : i === "unknown"
              ? "Unknown"
              : i;
      return (
        esc(name) +
        (time == null ? "" : " " + time + (extra ? "+" + extra : "") + "′") +
        (type === "pen" ? " (pen)" : "")
      );
    });
    const details = [
      m.venue === "N" ? "Neutral" : null,
      m.ground,
      m.attendance ? "Att. " + number(m.attendance) : null,
    ].filter(Boolean);
    const pens =
      m.pen_gf == null
        ? ""
        : away
          ? `${m.pen_ga}–${m.pen_gf} pens`
          : `${m.pen_gf}–${m.pen_ga} pens`;
    return `<a class="classified-game" href="${matchLink(m)}">
      <div class="dateline"><time>${date(m)}</time><span>${esc(m.cup)}${m.round === "Final" ? " · Final" : ""}</span></div>
      <div class="pair ${m.opponent.split(/[ -]/).some((word) => word.length > 11) ? "long-name" : ""}"><b>${left}</b><strong>${away ? m.ga : m.gf}</strong><strong>${away ? m.gf : m.ga}</strong><b>${right}</b></div>
      ${m.aet || pens ? `<div class="label">${[m.aet ? "After extra time" : "", pens].filter(Boolean).join(" · ")}</div>` : ""}
      ${m.gf ? `<div class="byline"><b>${united}:</b> ${scorers.join(", ")}${scorers.length !== m.gf || !m.complete ? " (partial record)" : ""}</div>` : ""}
      <div class="ground">${esc(details.join(" · "))}</div></a>`;
  };
  const cut = Math.ceil(page.length / 2);
  return `<div class="strip"><b>Classified results</b><span>${period}</span></div>
  <div class="classified ${page.length === 1 ? "single" : ""}"><div>${page.slice(0, cut).map(game).join("")}</div>${page.length > 1 ? `<div>${page.slice(cut).map(game).join("")}</div>` : ""}</div>`;
}

function formBook(page, list, period) {
  const line = (m) => `<a class="book-row" href="${matchLink(m)}">
  <time>${date(m)}</time><div><b>${esc(m.opponent)}</b><small>${esc(m.cup)}${m.round === "Final" ? " · Final" : ""}</small></div>
  <span>${m.venue}</span><strong>${score(m)}${note(m) ? `<small>${note(m)}</small>` : ""}</strong>
  <span class="stamp ${m.result}">${m.result}</span><span>${m.attendance ? number(m.attendance) : "—"}</span></a>`;
  const venue = (key, name) => {
    const games = list.filter((m) => !key || m.venue === key);
    const values = [
      games.length,
      ...["W", "D", "L"].map((r) => games.filter((m) => m.result === r).length),
      ...["gf", "ga"].map((k) => games.reduce((sum, m) => sum + m[k], 0)),
    ];
    return `<tr><th scope="row">${name}</th>${values.map((n) => `<td>${n}</td>`).join("")}</tr>`;
  };
  const tally = new Map();
  for (const m of list)
    for (const [i] of m.scorers)
      if (typeof i === "number") tally.set(i, (tally.get(i) || 0) + 1);
  const leaders = [...tally]
    .sort(
      (a, b) =>
        b[1] - a[1] || players[a[0]].name.localeCompare(players[b[0]].name),
    )
    .slice(0, 6);
  return `<div class="book-grid">
  <section><div class="strip"><b>Results</b><span>${period}</span></div>
  <div class="book-row keys"><span>Date</span><span>Opposition</span><span title="Venue">V</span><span>Score</span><span title="Result">R</span><span>Crowd</span></div>
  ${page.map(line).join("")}</section>
  <aside><div class="page-form"><div class="strip"><b>On this page</b></div>
  <div class="run">${page.map((m) => `<a class="stamp ${m.result}" aria-label="${date(m)} ${esc(m.opponent)} ${m.result} ${score(m)}" title="${date(m)} · ${esc(m.opponent)} · ${score(m)}" href="${matchLink(m)}">${m.result}</a>`).join("")}</div>
  <p class="note">In fixture list order. United score first. <br>H home · A away · N neutral</p></div><div class="totals">
  <h3>By ground</h3>
  <table aria-label="Results by venue"><thead><tr><th>Venue</th><th>P</th><th>W</th><th>D</th><th>L</th><th>F</th><th>A</th></tr></thead>
  <tbody>${venue("H", "Home")}${venue("A", "Away")}${venue("N", "Neutral")}${venue("", "Total")}</tbody></table>
  <h3>Leading scorers</h3>
  ${leaders.map(([i, n]) => `<a class="leader" href="#/player/${players[i].id}"><span>${esc(players[i].name)}</span><i></i><b>${n}</b></a>`).join("") || "No attributed goals."}
  <p class="note">Recorded United goals in this selection. Own goals excluded.</p></div></aside></div>`;
}
