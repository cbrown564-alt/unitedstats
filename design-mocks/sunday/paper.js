const { players, matches } = window.edition;
const main = document.querySelector("main");
const modal = document.querySelector("dialog");
const search = modal.querySelector("input");
const fmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const date = (m) => fmt.format(new Date(m.date));
const number = (n) => n.toLocaleString("en-GB");
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const clean = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("æ", "ae")
    .replaceAll("ø", "o");
const findPlayer = (id) => players.find((p) => p.id === id);
const playerLink = (p) => `<a href="#/player/${p.id}">${esc(p.name)}</a>`;
const score = (m) => `${m.gf}–${m.ga}`;
const note = (m) =>
  [
    m.aet ? "a.e.t." : "",
    m.pen_gf != null ? `${m.pen_gf}–${m.pen_ga} pens` : "",
  ]
    .filter(Boolean)
    .join(" · ");
const matchLink = (m) => "#/match/" + m.id;
const pageSize = 20;
const total = number(matches.length);
document.querySelector("#range").textContent =
  `${total} matches · ${matches.at(-1).date.slice(0, 4)}–${matches[0].date.slice(0, 4)}`;
for (const m of matches)
  m.search = clean(
    [m.date, date(m), m.cup, m.opponent, m.ground, m.season, m.round].join(" "),
  );
const features = [
  {
    id: "1968-05-29-benfica-n",
    player: "george-best",
    title: "Eight minutes at Wembley",
    text: "After ninety minutes United and Benfica were level. Then came George Best in the 92nd, Brian Kidd in the 93rd and Bobby Charlton in the 99th. United had their first European Cup.",
    caption: "George Best, pictured in 1976",
  },
  {
    id: "1996-05-11-liverpool-n",
    player: "eric-cantona",
    title: "Four minutes from extra time",
    text: "United and Liverpool had gone 85 minutes without a goal. In the 86th, Eric Cantona struck the only one of the FA Cup final.",
    caption: "Eric Cantona, archive portrait",
  },
  {
    id: "2004-09-28-fenerbahce-h",
    player: "wayne-rooney",
    title: "A hat-trick on his debut",
    text: "Wayne Rooney’s first United goal came after 17 minutes. By the 54th he had three. Fenerbahçe left Old Trafford on the wrong end of a 6–2 scoreline.",
    caption: "Wayne Rooney, archive portrait",
  },
];
function portrait(p, caption = p.name) {
  if (!p.photo) return "";
  return `<figure><img src="../../public${esc(p.photo)}" alt="${esc(p.name)}">
 <figcaption>${esc(caption)} · <a href="${esc(p.credit)}">${esc(p.artist || "Wikimedia Commons")} · ${esc(p.license)}</a> (cropped, monochrome)</figcaption></figure>`;
}
function rows(list) {
  return `<div class="fixtures">${list
    .map(
      (m) => `<a class="fixture" href="${matchLink(m)}">
 <time>${date(m)}</time><span class="opponent">${esc(m.opponent)} <small>${m.venue}</small></span>
 <span class="cup">${esc(m.cup)}${m.round === "Final" ? " · Final" : ""}</span>
 <b class="result">${score(m)}${note(m) ? `<small>${note(m)}</small>` : ""}</b>
 <span class="outcome ${m.result}">${m.result}</span><span class="arrow">↗</span></a>`,
    )
    .join("")}</div>`;
}
const heading = (title, url, label) =>
  `<div class="section"><h2>${title}</h2>${url ? `<a href="${url}">${label}&nbsp;→</a>` : ""}</div>`;
function home(query) {
  const f =
    features.find((x) => x.player === query.get("feature")) || features[0];
  const m = matches.find((x) => x.id === f.id);
  const p = findPlayer(f.player);
  return `<article class="lead">
 <div class="story"><div class="label red">${date(m)} &nbsp; / &nbsp; ${m.cup}${m.round === "Final" ? " final" : ""}</div>
 <h1><a href="${matchLink(m)}">${f.title}</a></h1>
 <p>${f.text}</p>
 <div class="actions"><a class="button" href="${matchLink(m)}">Read the match record →</a><a href="#/player/${p.id}">${p.name}’s record</a></div></div>
 ${portrait(p, f.caption)}
 <aside><div class="label">From the archive</div>
 ${features
   .filter((x) => x !== f)
   .map(
     (x) =>
       `<a class="tease" href="#/?feature=${x.player}"><span class="label red">${date(matches.find((y) => y.id === x.id))}</span><h3>${x.title}</h3><span>${findPlayer(x.player).name} →</span></a>`,
   )
   .join("")}
 <a class="random" href="${matchLink(matches[Math.floor(Math.random() * matches.length)])}">A random match ↗</a></aside>
 </article>
 <div class="columns"><section>${heading("Latest results", "#/matches", "All " + total + " matches")}${rows(matches.slice(0, 5))}</section>
 <section>${heading("Players", "#/players", "Directory")}${["george-best", "bobby-charlton", "peter-schmeichel", "wayne-rooney", "ryan-giggs"].map((id) => playerRow(findPlayer(id))).join("")}</section></div>`;
}
function playerRow(p) {
  return `<a class="person" href="#/player/${p.id}"><b>${esc(p.name)}</b><span>${esc(p.career)} ↗</span></a>`;
}
function pager(path, q, size) {
  const pages = Math.max(1, Math.ceil(size / pageSize));
  const page = Math.min(Math.max(1, parseInt(q.get("page")) || 1), pages);
  const link = (n, label) => {
    const next = new URLSearchParams(q);
    next.set("page", n);
    return `<a href="#/${path}?${esc(next)}">${label}</a>`;
  };
  return {
    offset: (page - 1) * pageSize,
    html:
      pages > 1
        ? `<div class="pager"><span>${page > 1 ? link(page - 1, "← Previous") : ""}</span>Page ${page} of ${pages}<span>${page < pages ? link(page + 1, "Next →") : ""}</span></div>`
        : "",
  };
}
function select(q, name, label, values, all = "All") {
  return `<label>${label}<select name="${name}"><option value="">${all}</option>${values
    .map((v) => {
      const [value, caption] = Array.isArray(v) ? v : [v, v];
      return `<option value="${esc(value)}" ${q.get(name) === value ? "selected" : ""}>${esc(caption)}</option>`;
    })
    .join("")}</select></label>`;
}
const seasons = [...new Set(matches.map((m) => m.season))];
const cups = [...new Set(matches.map((m) => m.cup))].sort();
const appears = (m, i) => m.starts.includes(i) || m.subs.includes(i);
const goals = (m, i) => m.scorers.filter((s) => s[0] === i).length;
const cleanSheet = (m, i) => m.starts.includes(i) && m.ga === 0;
const empty = (path) =>
  `<p class="empty">No results with these filters. <a href="#/${path}">Clear filters</a></p>`;
function archive(q) {
  const p = findPlayer(q.get("player"));
  const i = players.indexOf(p);
  const list = matches.filter(
    (m) =>
      (!p ||
        (q.has("goals")
          ? goals(m, i)
          : q.has("shutout")
            ? cleanSheet(m, i)
            : appears(m, i))) &&
      (!q.get("q") || m.search.includes(clean(q.get("q")))) &&
      ["season", "cup", "result", "venue"].every(
        (k) => !q.get(k) || m[k] === q.get(k),
      ),
  );
  if (q.get("order") === "old") list.reverse();
  const { offset, html } = pager("matches", q, list.length);
  const edition = q.get("edition") === "pink" ? "pink" : "book";
  const reset = "#/matches?edition=" + edition;
  const withoutPlayer = new URLSearchParams(q);
  for (const key of ["player", "goals", "shutout", "page"])
    withoutPlayer.delete(key);
  const context = p
    ? `<div class="context">${playerLink(p)} · ${q.has("goals") ? "Recorded scoring matches" : q.has("shutout") ? "Clean sheets in starts" : "Recorded appearances"} <a href="#/matches?${esc(withoutPlayer)}">Remove ×</a></div>`
    : "";
  const filters = `<form data-path="matches"><input type="hidden" name="edition" value="${edition}">
 ${
   p
     ? ["player", "goals", "shutout"]
         .filter((k) => q.has(k))
         .map(
           (k) => `<input type="hidden" name="${k}" value="${esc(q.get(k))}">`,
         )
         .join("")
     : ""
 }
 <label>Search<input name="q" value="${esc(q.get("q"))}" placeholder="Opponent, date or ground"></label>
 ${select(q, "season", "Season", seasons)}
 ${select(q, "cup", "Competition", cups)}
 ${select(q, "venue", "Venue", [
   ["H", "Home"],
   ["A", "Away"],
   ["N", "Neutral"],
 ])}
 ${select(q, "result", "Result", [
   ["W", "Won"],
   ["D", "Drew"],
   ["L", "Lost"],
 ])}
 ${select(q, "order", "Order", [["old", "Oldest first"]], "Newest first")}
 <button class="button">Apply</button></form>
`;
  return supplement({
    q,
    edition,
    reset,
    context,
    filters,
    list,
    offset,
    pagination: html,
  });
}
function directory(q) {
  const list = players.filter(
    (p) =>
      clean(p.name).includes(clean(q.get("q") || "")) &&
      (!q.get("role") || p.bucket === q.get("role")),
  );
  if (q.get("order") === "name")
    list.sort((a, b) => a.name.localeCompare(b.name));
  const { offset, html } = pager("players", q, list.length);
  return `<div class="title"><h1>Players</h1><span>${list.length} profiles</span></div>
 <form class="directory" data-path="players"><label>Player name<input name="q" value="${esc(q.get("q"))}" placeholder="Find a player"></label>
 ${select(q, "role", "Position", [
   ["GK", "Goalkeeper"],
   ["DEF", "Defender"],
   ["MID", "Midfielder"],
   ["FWD", "Forward"],
 ])}
 ${select(q, "order", "Order", [["name", "Name"]], "Career appearances")}<button class="button">Apply</button></form>
 ${
   !q.toString()
     ? `<div class="portraits">${[
         "george-best",
         "eric-cantona",
         "peter-schmeichel",
         "wayne-rooney",
       ]
         .map((id) => {
           const p = findPlayer(id);
           return `<div><h3>${playerLink(p)}</h3>${portrait(p)}</div>`;
         })
         .join("")}</div>`
     : ""
 }
 ${heading("Player index", "#/players", "Reset")}
 ${
   list.length
     ? `<div class="index">${list
         .slice(offset, offset + pageSize)
         .map(playerRow)
         .join("")}</div>${html}`
     : empty("players")
 }`;
}
function profile(p) {
  const i = players.indexOf(p);
  const apps = matches.filter((m) => appears(m, i));
  const defensive = ["DEF", "GK"].includes(p.bucket);
  const metric = defensive ? "Clean sheets" : "Goals";
  const measure = defensive ? cleanSheet : goals;
  const sum = (list) => list.reduce((n, m) => n + Number(measure(m, i)), 0);
  const recorded = defensive
    ? apps.filter((m) => cleanSheet(m, i))
    : matches.filter((m) => goals(m, i));
  const url = "#/matches?player=" + p.id;
  const metricUrl = url + (defensive ? "&shutout=1" : "&goals=1");
  const seasonsPlayed = [
    ...new Set([...apps, ...recorded].map((m) => m.season)),
  ].sort();
  const splits = seasonsPlayed.map((season) => ({
    season,
    apps: apps.filter((m) => m.season === season).length,
    value: sum(recorded.filter((m) => m.season === season)),
  }));
  const peak = Math.max(1, ...splits.map((s) => s.value));
  const best = splits.filter((s) => s.value === peak);
  const career =
    p.career ||
    [apps.at(-1)?.date.slice(0, 4), apps[0]?.date.slice(0, 4)]
      .filter(Boolean)
      .join("–");
  const highlight = features.find((f) => f.player === p.id);
  const featured = matches.find((m) => m.id === highlight?.id);
  const feature = featured
    ? `<aside class="feature"><div class="label red">${date(featured)} · ${featured.cup}</div><h3><a href="${matchLink(featured)}">${highlight.title} →</a></h3><p>${highlight.text}</p></aside>`
    : "";
  const unit = defensive
    ? peak === 1
      ? "clean sheet in a start"
      : "clean sheets in starts"
    : peak === 1
      ? "goal"
      : "goals";
  const intro = best.length
    ? `<p>${best.map((s) => `<a href="${metricUrl}&season=${s.season}">${s.season}</a>`).join(", ")} · ${peak} ${unit}, ${esc(p.name)}’s highest recorded season total.</p>`
    : "";
  return `<div class="crumb"><a href="#/players">Players</a> / ${esc(p.name)}</div>
 <article class="profile ${p.photo ? "" : "no-photo"}">
 ${portrait(p, p.id === "george-best" ? "George Best, 1976" : p.name)}
 <div><div class="label red">${esc([p.position, career].filter(Boolean).join(" · ") || "United player")}</div><h1>${esc(p.name)}</h1>
 ${intro}
 <div class="numbers"><a href="${url}"><strong>${p.apps ?? apps.length}</strong>${p.apps != null ? "Appearances" : "Recorded apps"} ↗</a>
 <a href="${metricUrl}"><strong>${defensive ? recorded.length : (p.goals ?? sum(recorded))}</strong>${metric} ↗</a>
 ${defensive ? `<div><strong>${apps.filter((m) => m.starts.includes(i)).length}</strong>Recorded starts</div>` : ""}</div>
 <p class="note">${p.url ? `<a href="${esc(p.url)}">Career totals</a> as of ${date({ date: p.asOf })}. ` : ""}Match records cover ${apps.length} appearances${defensive ? ". Clean sheets count starts in which United conceded no goals." : ` and ${sum(recorded)} goals.`} ${p.apps != null && (p.apps !== apps.length || (!defensive && p.goals !== sum(recorded))) ? "The match list differs from the career totals." : ""}</p></div>
 </article>
 <div class="columns player-body"><section>${heading("Season by season", url, "All appearances")}
 <div class="season label"><span>Season</span><span>Apps</span><span>${metric}</span></div>
 ${splits.map((s) => `<div class="season"><a href="${url}&season=${s.season}">${s.season}</a><span>${s.apps}</span><a aria-label="${s.value} ${metric} in ${s.season}" href="${metricUrl}&season=${s.season}"><i style="width:${(s.value / peak) * 80}%"></i>${s.value}</a></div>`).join("") || "<p>No season records available.</p>"}
 </section><section>${feature}${heading("In the line-up")}
 ${apps.length ? [...new Set([apps.at(-1), apps[0]])].map((m, j) => `<a class="tease" href="${matchLink(m)}"><span class="label red">${j ? "Latest" : "First"} recorded · ${date(m)}</span><h3>${score(m)} v ${esc(m.opponent)} ↗</h3>${esc(m.cup)}</a>`).join("") : "No appearances recorded."}</section></div>`;
}
function match(m) {
  const story = features.find((f) => f.id === m.id);
  const lineup = (list) => list.map((i) => playerLink(players[i])).join(", ");
  return `<div class="crumb"><a href="#/matches">Match archive</a> / <a href="#/matches?season=${m.season}">${m.season}</a></div>
 <article class="report"><div class="label red">${esc([date(m), m.cup, m.round].filter(Boolean).join(" · "))}</div>
 <h1>${m.date < "1902-04-26" ? "Newton Heath" : "Manchester United"} <em class="${m.result}">${score(m)}</em> ${esc(m.opponent)}</h1>
 ${note(m) ? `<b>${note(m)}</b>` : ""}
 <p>${esc([{ H: "Home", A: "Away", N: "Neutral" }[m.venue], m.ground, m.attendance ? "Attendance " + number(m.attendance) : ""].filter(Boolean).join(" · "))}</p></article>
 <div class="columns"><section>${story ? `<h2>${story.title}</h2><p>${story.text}</p>` : ""}
 ${heading("United scorers")}
 ${m.scorers.map(([i, time, extra, type]) => `<div class="person"><b>${type === "og" ? "Opposition own goal" : typeof i === "number" ? playerLink(players[i]) : i === "unknown" ? "Unknown scorer" : esc(i)}${type === "pen" ? " (penalty)" : ""}</b><span>${time != null ? time + (extra ? "+" + extra : "") + "′" : "Minute unknown"}</span></div>`).join("")}
 ${!m.gf ? "<p>No United goals.</p>" : !m.complete || m.gf !== m.scorers.length ? '<p class="note">Scoring details may be incomplete.</p>' : ""}
 <p class="note">Sources · ${esc(m.sources.join(", "))}</p></section>
 <section>${heading("United line-up")}<p>${lineup(m.starts) || "No line-up recorded."}</p>
 ${m.subs.length ? `<h3>Substitutes used</h3><p>${lineup(m.subs)}</p>` : ""}
 <a class="red" href="#/matches?q=${encodeURIComponent(m.opponent)}">All matches against ${esc(m.opponent)} →</a></section></div>`;
}
function render() {
  modal.close();
  const [path, query] = location.hash.slice(2).split("?");
  const [route, id] = path.split("/");
  const q = new URLSearchParams(query);
  const p = findPlayer(id);
  const m = matches.find((item) => item.id === id);
  main.innerHTML =
    route === "matches"
      ? archive(q)
      : route === "players"
        ? directory(q)
        : route === "player" && p
          ? profile(p)
          : route === "match" && m
            ? match(m)
            : home(q);
  const active =
    route === "player" ? "players" : route === "match" ? "matches" : route;
  for (const a of document.querySelectorAll("nav a"))
    a.setAttribute("aria-current", a.hash === "#/" + active ? "page" : "false");
  document.title = main.querySelector("h1").textContent + " · Red Thread";
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
main.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  const q = new URLSearchParams();
  for (const [k, v] of new FormData(form)) if (v.trim()) q.set(k, v.trim());
  location.hash = "/" + form.dataset.path + (q.size ? "?" + q : "");
});
function results() {
  const q = clean(search.value.trim());
  const people = players.filter((p) => clean(p.name).includes(q)).slice(0, 4);
  const games = matches.filter((m) => m.search.includes(q)).slice(0, 4);
  const more = encodeURIComponent(search.value.trim());
  modal.querySelector("#hits").innerHTML =
    people.length || games.length
      ? `${people.length ? heading("Players", "#/players?q=" + more, "See all") + people.map(playerRow).join("") : ""}
 ${games.length ? heading("Matches", "#/matches?q=" + more, "See all") + rows(games) : ""}`
      : '<p>No matches or players found. Try a surname or a year.</p><button class="button" id="clear">Clear search</button>';
}
search.oninput = results;
document.querySelector("#search").onclick = () => {
  search.value = "";
  results();
  modal.showModal();
  search.focus();
};
modal.onclick = (e) => {
  if (e.target.closest("a,.close")) modal.close();
  if (e.target.id === "clear") {
    search.value = "";
    results();
    search.focus();
  }
};
document.querySelector("#up").onclick = () => {
  window.scrollTo(0, 0);
  document.querySelector(".brand").focus();
};
window.addEventListener("hashchange", render);
render();
