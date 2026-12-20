// Small offline extract of data/canonical/matches/1998-99.json.
// Each event holds the minute, scorer and whether United scored.
const games = [
  {
    day: 16,
    opponent: "Tottenham Hotspur",
    ground: "Old Trafford",
    crowd: "55,189",
    cup: "Premier League",
    title: "One point clear",
    slug: "tottenham-hotspur-h",
    story:
      "United went behind to Spurs on the last day. Beckham drew them level before the break. Three minutes after it, Cole scored the goal that kept Arsenal a point behind.",
    goals: [
      ["26", "Les Ferdinand", false],
      ["43", "David Beckham", true],
      ["48", "Andy Cole", true],
    ],
    photo: "pl-celebration",
    caption: "The league trophy at Old Trafford",
    file: "1998-99 Premier League title celebrations (cropped).jpg",
    sources: "engsoccerdata, Wikipedia and MUFCInfo",
  },
  {
    day: 22,
    opponent: "Newcastle United",
    ground: "Wembley",
    crowd: "79,101",
    cup: "FA Cup",
    title: "Six days later, the Double",
    slug: "newcastle-united-n",
    story:
      "Sheringham came off the bench and scored in the eleventh minute. Scholes added the second. Four days later, United would need Sheringham off the bench again.",
    goals: [
      ["11", "Teddy Sheringham", true],
      ["52", "Paul Scholes", true],
    ],
    photo: "fa-cup-lift",
    caption: "The walk up the Wembley steps",
    file: "1999 FA Cup Final trophy presentation.jpg",
    sources: "engsoccerdata and Wikipedia",
  },
  {
    day: 26,
    opponent: "Bayern Munich",
    ground: "Camp Nou",
    crowd: "90,245",
    cup: "Champions League",
    title: "Two minutes in Barcelona",
    slug: "bayern-munich-n",
    story:
      "At ninety minutes, Bayern led. At ninety-one, Teddy Sheringham had bought United extra time. Two minutes later, Ole Gunnar Solskjær made sure they never had to play it.",
    goals: [
      ["6", "Mario Basler", false],
      ["90+1", "Teddy Sheringham", true],
      ["90+3", "Ole Gunnar Solskjær", true],
    ],
    photo: "barcelona-climax",
    caption: "United with the European Cup at Camp Nou",
    file: "1999 UEFA Champions League celebration.jpg",
    sources: "Wikipedia and MUFCInfo",
  },
];
const main = document.querySelector("main");
const modal = document.querySelector("dialog");
const panel = document.querySelector("#panel");
let selected = 2;
let step = 1;
const date = (g) => g.day + " May 1999";
const score = (g, n = g.goals.length) => {
  const united = g.goals.slice(0, n).filter((goal) => goal[2]).length;
  return united + "–" + (n - united);
};
function picture(g) {
  const fa = g.day === 22;
  const artist = fa ? "Michael Cairns" : "Seán Murray";
  const licence = fa ? "by" : "by-sa";
  return `<figure><img src="../../public/media/journey/${g.photo}.webp" alt="${g.caption}">
    <figcaption>${g.caption} · <a href="https://commons.wikimedia.org/wiki/File:${g.file.replaceAll(" ", "_")}">${artist}</a>
    · <a href="https://creativecommons.org/licenses/${licence}/2.0/">CC ${licence.toUpperCase()} 2.0</a> (cropped)</figcaption></figure>`;
}
const row = (
  g,
  i,
) => `<button class="row" data-open="${i}"><small>${g.day} May</small>
  <span>${g.opponent}</span><b>${score(g)}</b>↗</button>`;
function record(i) {
  const g = games[i];
  panel.innerHTML = `<small>${date(g)} · ${g.cup}</small>
    <h2 id="heading">Man United ${score(g)}<br>${g.opponent}</h2>
    <b>${g.ground} · Attendance ${g.crowd}</b>
    <p>${g.story}</p>
    ${g.goals.map(([time, name, home], j) => `<div class="row"><small>${time}′</small><span>${name} ${home ? "" : "(" + g.opponent + ")"}</span><b>${score(g, j + 1)}</b></div>`).join("")}
    <p class="source">Match sources · ${g.sources} <br><a href="https://utdred.com/match/1999-05-${g.day}-${g.slug}">Full record on utdred.com ↗</a></p>
    <button class="action" data-open="${(i + 1) % 3}">${i === 2 ? "Back to 16 May" : "Next match"} · ${games[(i + 1) % 3].opponent} →</button>`;
  modal.showModal();
  modal.scrollTop = 0;
  modal.querySelector(".close").focus({ preventScroll: true });
}
function search() {
  panel.innerHTML = `<small>Treble special · May 1999</small><h2 id="heading">Find a match</h2>
  <input type="search" aria-label="Search the three matches" placeholder="Opponent, goalscorer, ground or date">
  <div id="results"></div>`;
  const input = panel.querySelector("input");
  const clean = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replaceAll("æ", "ae");
  input.oninput = () => {
    const term = clean(input.value.trim());
    panel.querySelector("#results").innerHTML =
      games
        .map((g, i) =>
          clean(
            [
              date(g),
              g.opponent,
              g.ground,
              g.cup,
              ...g.goals.map((e) => e[1]),
            ].join(" "),
          ).includes(term)
            ? row(g, i)
            : "",
        )
        .join("") ||
      '<p>No match in these three games. Try “Sheringham”.</p><button class="action" data-search>Show all three</button>';
  };
  input.oninput();
  modal.showModal();
  input.focus();
}
function paper(g) {
  return `<div class="edition"><small>The Treble issue</small><span>Manchester United · 1998/99</span><small>May 1999</small></div>
    <article><div><small>${date(g)} &nbsp; / &nbsp; ${g.cup}</small>
    <h1>${g.title}</h1><p>${g.story}</p>
    <button class="action" data-open="${selected}">Read the match record &nbsp; →</button></div>
    ${picture(g)}</article>
    <h2>Ten days, three trophies</h2>
    <section>${games
      .map(
        (m, i) => `<button data-pick="${i}" aria-pressed="${i === selected}">
    <small>${m.day} May · ${m.ground}</small><strong>${m.cup}</strong>
    United ${score(m)} ${m.opponent}</button>`,
      )
      .join("")}</section>`;
}
// Original programme covers, with simplified silhouettes of each trophy.
function trophy(i) {
  const bowls = [
    "M66 49H154L149 111Q145 137 110 149Q75 137 71 111Z",
    "M78 54H142Q124 80 149 100Q155 133 110 145Q65 133 71 100Q96 80 78 54Z",
    "M62 58H158Q169 137 110 153Q51 137 62 58Z",
  ];
  return `<svg viewBox="0 0 220 208" aria-hidden="true" stroke="currentColor" stroke-width="5" fill="var(--metal)" stroke-linejoin="round">
    <path fill="none" stroke-width="8" d="${i === 2 ? "M65 75C10 -36 3 102 79 130M155 75C210 -36 217 102 141 130" : "M78 70Q19 46 55 98L82 115M142 70Q201 46 165 98L138 115"}"/>
    <path d="M103 134H117L123 167L144 177H76L97 167Z"/>
    <path d="${bowls[i]}"/>
    ${i === 0 ? '<path d="M66 48L56 19L89 33L110 10L131 33L164 19L154 48Z"/>' : i === 1 ? '<path d="M72 54L110 30L148 54Z"/><circle cx="110" cy="23" r="8"/>' : ""}
    <path fill="currentColor" d="M65 179H155V192H65Z"/>
    <path fill="none" d="M87 84Q79 112 100 127M87 68H133"/>
    <path fill="var(--ribbon)" stroke="none" d="M${i === 2 ? 36 : 47} 60l12 3 -14 108 -10 -16 -13 10Z M${i === 2 ? 184 : 173} 60l-12 3 14 108 10 -16 13 10Z"/>
  </svg>`;
}
function covers() {
  return `<div class="deck"><small>1998/99 &nbsp; ★ &nbsp; May collection</small><h1>The Treble</h1>
    <p>Three matches in ten days. Pick a programme to open the match record.</p></div>
    <section>${games
      .map(
        (g, i) => `<button data-open="${i}">
      <small>No. 0${i + 1} <span>${date(g)}</span></small>
      <strong>${["Premier<br>League", "FA Cup<br>Final", "Champions<br>League"][i]}</strong>
      ${trophy(i)}
      <footer>v ${g.opponent} <span>↗</span></footer>
    </button>`,
      )
      .join("")}</section>`;
}
function replay(g) {
  const atEnd = step === g.goals.length;
  const goal = g.goals[step - 1];
  const commentary = [
    [
      "The last day of the league season. United start a point ahead of Arsenal.",
      "Ferdinand puts Spurs ahead at Old Trafford. Use the arrows to follow the goals.",
      "Two minutes before half-time, Beckham brings United level.",
    ],
    [
      "Six days after winning the league, United meet Newcastle at Wembley.",
      "Sheringham comes off the bench and puts United ahead. Follow the next goal with the arrow.",
    ],
    [
      "The league and FA Cup are already won. Only Bayern stand between United and the Treble.",
      "Bayern led from the sixth minute. Step through the next two goals to see how quickly the European Cup changed hands.",
      "Sheringham equalises in stoppage time. As it stands, the final is going to extra time.",
    ],
  ];
  return `<div class="tabs">${games.map((m, i) => `<button data-pick="${i}" aria-pressed="${i === selected}">${m.day} May <span>· ${m.ground}</span></button>`).join("")}</div>
    <div class="board">
    <small>${g.cup}${selected ? " final" : ""} &nbsp; / &nbsp; ${date(g)}</small>
    <h1>${["The title decider", "The Double", "Two minutes in Barcelona"][selected]}</h1>
    <div class="teams"><div>${shirt("#ec382b", "white")}United</div>
    <output>${score(g, step)}</output>
    <div>${shirt(["white", "#262d38", "#761d35"][selected], ["#243455", "white", "#b0b8d1"][selected])}${g.opponent}</div></div>
    <div class="controls"><button data-step="${step - 1}" aria-label="Previous goal" ${!step ? "disabled" : ""}>←</button>
    <div aria-live="polite">${goal ? `<small>${goal[0]}′ · ${goal[2] ? "United" : g.opponent}</small><b>${goal[1]}</b>` : "Kick-off"}</div>
    <button data-step="${atEnd ? 0 : step + 1}" aria-label="${atEnd ? "Restart" : "Next goal"}">${atEnd ? "↺" : "→"}</button></div>
    <div class="steps">${["Start", ...g.goals.map((e) => e[0] + "′")].map((t, j) => `<button data-step="${j}" aria-pressed="${step === j}">${t}</button>`).join("")}</div>
    </div>
    <div class="under"><p>${commentary[selected][step] ?? g.story}</p>
    <button class="action" data-open="${selected}">Match record →</button></div>`;
}
function shirt(color, trim) {
  return `<svg viewBox="0 0 100 90" aria-hidden="true"><path fill="${color}" stroke="#132f32" stroke-width="2" d="M34 6Q50 15 66 6L84 14 98 38 81 48 74 38 76 85H24L26 38 19 48 2 38 16 14Z"/>
    <path stroke="${trim}" stroke-width="5" fill="none" d="M34 8Q50 34 66 8M6 34L21 43M94 34L79 43M57 33H66"/></svg>`;
}
function render() {
  const mode = location.hash.slice(1);
  const view = ["covers", "paper", "replay"].includes(mode) ? mode : "paper";
  document.body.className = view;
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.setAttribute("aria-current", a.hash === "#" + view ? "page" : "false"),
    );
  main.innerHTML = { paper, covers, replay }[view](games[selected]);
}
document.addEventListener("click", (event) => {
  const btn = event.target.closest("button");
  if (!btn) return;
  const data = btn.dataset;
  if ("open" in data) record(Number(data.open));
  if ("search" in data) search();
  if ("pick" in data || "step" in data) {
    if ("pick" in data) {
      selected = Number(data.pick);
      step = 1;
    } else step = Number(data.step);
    const index = [...main.querySelectorAll("button")].indexOf(btn);
    render();
    const target = main.querySelectorAll("button")[index];
    if (target.disabled)
      main
        .querySelector("[aria-pressed=true][data-step]")
        .focus({ preventScroll: true });
    else target.focus({ preventScroll: true });
    if (document.body.className === "paper") window.scrollTo(0, 0);
  }
});
window.onhashchange = () => {
  render();
  window.scrollTo(0, 0);
};
render();
