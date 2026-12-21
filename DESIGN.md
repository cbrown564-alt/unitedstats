# Red Thread design

## Sunday Paper

An independent football paper for readers who enjoy finding their way through United’s record. Give the lead photograph and headline room on the front page. As readers move into a report or a register, spend that space on scores, names and dates. A reader looking for a particular fixture should be able to start in the archive.

## Type and colour

Use warm paper (#f9f6ed), ink (#201e19), thin rules (#c9c2b6) and red (#aa2419) for emphasis. The default masthead and headlines use Georgia with a serif fallback. Use Archivo for controls and short labels, Plex Mono for dates and tabular figures. Keep body copy in sentence case. Use single rules between related items and heavier rules at section changes. Avoid decorative washes and floating controls.

The P5 trial covers the front page, the 1968 European Cup final report and George Best’s profile. Pair the Red Thread wordmark with Display Italic for editorial headlines and upright Display for names and scores. Use Small for compact headings and the lighter Text for reading. Keep archive dates in Plex Mono so readers can scan them separately from the prose. Check the three layouts together before extending the family to other pages.

Use ink black (#201e19) for wins, grey (#666666) for draws and red (#a42117) for losses across the archive, charts and shared previews. Pair colour with letters, labels or position. Reserve gold for honours in result graphics. Preserve readable contrast when graphics appear over photographs. Caption historical images with attribution and date when known. Distinguish a later portrait from a photograph of the featured event.

## Navigation and layout

Use a masthead, visible search, a horizontal section list and a footer directory. On phones the masthead returns to the front page. Keep the other four sections visible. Place controls in the reading order. Preserve keyboard focus, the slash shortcut, Escape to close search, and a link to the full search page.

The front page uses a lead, photograph and archive column. Connect the lead to the fixtures behind it, each with a match link and the whole run available in playing order in The Form Book. Collapse to a single reading order on a phone. A report leads with the home side first, the result, match context and recorded scorers. Give player and season records a direct route to the relevant fixtures. The Stories index groups authored features, questions and comparisons. Individual features may use the full width for their figures.

## Archive indexes

Open the player, season and manager registers with a credited portrait and a short passage linking the people, seasons and matches in the story. Keep the search or period links directly above the records. Give names and dates priority over charts. Use aligned columns for figures and move the supporting detail below the name on phones. Season totals cover all competitions, with the league finish identified separately. Group managers by first match and flag separate spells.

## Archive detail pages

Let the record determine the number of columns. Use a credited local portrait when available. Give the space back to the name, career or season review when there is no photograph. Separate career totals from appearances in recorded line-ups. Label the earliest and latest recorded matches accordingly, and list a match only once when several milestones coincide.

Pair the season review with the competition totals and a linked run of results. Include the league table only when standings exist. Both featured reports and fixtures opened from the Form Book use the same score, dateline and team sheet. Keep known goal times visible when others are missing. Offer the replay only when the timed goals account for the score. Keep charts and formation diagrams available below the written record.

List each spell in charge separately and link major honours to the season or deciding match. Pair the head-to-head introduction with the ground record. Show every meeting for up to twenty fixtures. For longer rivalries, start with the latest eight and keep the full list in Matches. Link each score and season separately so readers can follow either story.

## The Form Book

The match archive is a results supplement. In lists, United’s score comes first, with home, away or neutral marked separately. Preserve extra time and shoot-out notes. Keep date, opponent, venue, score and result visible at phone widths. Keep search and sorting visible. Link season headings to the season review when results are in date order. The form strip follows the visible fixture order, while the history chart stays chronological. Ground records and leading recorded scorers cover the whole selection, including other pages. Exclude own goals from the scorer list. Keep filters and sorting in the URL. Offer a clear way to reset empty results or retry a failed load.

## Motion

Keep a readable record at rest. Let readers choose film playback and match replays. Honour reduced motion in animated stories and charts.

## Composition Principles

These principles were distilled from the match-detail redesign (June 2026) but apply
across the product. They favour a few dense, self-explanatory objects over stacks of
labelled panels.

**One element per fact.** If two elements derive from the same underlying events, they
are one element. The match page had a goal timeline and a score ribbon that were two
views of the same timed goals; they became a single `MatchFlow` bar. The header score
and Elo rating row were de-duplicated the same way. Before adding a panel, check whether
an existing one already carries the same data.

**Encode meaning in the object, not a legend.** Prefer colour, position, and shape over
captions and keys. `MatchFlow` colours the bar by United's lead — red ahead, neutral grey
at level, near-black behind, deepening with the margin — so the shape of the result reads
at a glance with no numbers. This extends the color-semantic rule from Charts: encoding is
fine when it is intrinsic to the object and still text-backed on inspection.

**Position carries category.** Use spatial placement to distinguish groups instead of a
legend. `MatchFlow` puts United scorers above the bar and opponent scorers below; the side
is the team. Labels only stagger into a second lane when same-side events cluster in time,
because opposite sides can never collide.

**Events live on the object they belong to.** Put a fact where the reader would look for
it. Goals, assists, and bookings render onto the player shirts on the teamsheet pitch (a
football for a scorer, a boot for an assister, a card marker for a booking) rather than in
stacked boxes below. Print outfield shirts in red, the goalkeeper in black and unused substitutes in outline. Leave unrecorded numbers blank.

Use recorded roles first. Label the diagram as estimated whenever it relies on historical shirt conventions, career positions, other starts or a sourced player profile. Leave players without evidence outside the diagram and omit the formation count for an incomplete XI.

**Share one content column.** Sibling sections should align to the same width. The venue
strip, Elo bar, and timeline span the content column together rather than floating at mixed
`max-w` values. Fixture meta splits into aligned sub-columns. Use a fixed-column grid for
anything that must never wrap, such as the scoreboard score.

**Responsive by swapping content, not scrolling.** Long labels swap tier by viewport
rather than forcing horizontal scroll: hero team names render as full name → broadcast
short → 3-letter code (`lib/clubNames.ts`), with `min-w-0` grid cells and the full name
preserved in the tooltip.

**Subtract aggressively.** Delete context that does not earn its place. The redesign
removed two whole components and a "late goals that season" section outright. Fewer, denser
objects beat more, thinner ones.

The principles above came from the match-detail redesign; the four below were distilled from
the page-by-page refresh that carried it across every surface (mid-2026).

**Lead with the computed answer; keep the raw ledger as an auditable appendix.** A detail or
index list should resolve into the reader's intent, not present a ledger ordered by recency.
Readers arrive to verify a record, see the notable cases, locate a remembered item, or feel
the shape over time — reverse-chron pagination serves almost none of these. So the strongest
surfaces lead with a curated answer-object computed from signals the page already owns
(`NotableMatches`, `HaulCards`, `RecordCards`, `Leaderboard`), put the shape next
(`ResultSpine`, `ContributionSpine`), and keep the complete record as the last, auditable
section (`MatchArchive`, the sortable register). Filters are not the answer: they make the
reader discover what is notable when the page already knows.

**Render only the facets the data can fill.** Let coverage shape the layout. A module's
secondary readouts, facet columns, and sub-lanes should appear only when their number means
something — no "—" filler cells, no fixed grid of mostly-empty tiles. An honest page about
partial data grows and shrinks with the evidence (per-card gating on `RunCallouts` and
`NotableMatches`, the single-spine `CupRun` that asserts only United's side, volume gates on
every spine). This is the slice/coverage contract expressed in the layout itself — "Subtract
aggressively" applied per-facet, not just per-module.

**Encode the baseline into the geometry.** When the finding is "X beats the normal rate",
draw the normal rate *as a line through the visual* so clearing it is literally visible
rather than asserted in prose: the perfect-forecast diagonal in `ReliabilityCurve`, the
break-even line through `OpponentRivalryMap`, the centre fulcrum of a diverging `WdlBar`. The
corollary, learned the hard way: the only honest baseline for a split is break-even (does it
win more than it loses?), because a subject's deviation from its *own* average can only ever
redraw the same shape — home > away is league-wide physics, true of every manager. A visual
that draws the same shape regardless of subject is decoration, not analysis; kill it even
when it is pretty.

## Charts And Data Visualization

Charts should make patterns readable before they look impressive.

The Chart System includes three layers:

- Chart primitives: the reusable chart types and static SVG fallbacks.
- Interactive chart layer: hand-drawn, server-rendered charts with a small client inspector for direct reading support.
- Chart frame: title, legend, value callouts, slice, coverage, and evidence trail.

Inspectable chart data should carry reader-facing context, not only coordinates. Time-series
data should include `x` and `y` for plotting, `label` for the human-readable x value,
`valueLabel` for the formatted value, optional `meta` for one short contextual line, and
optional `href` when the datum maps cleanly to evidence. Bar data should follow the same
reader-facing contract with `label`, `value`, `valueLabel`, and optional `meta` or `href`.

Use:

- Line and area charts for time series, especially Elo and seasonal trends.
- Bars for comparison, distribution, and records.
- Ordered tables when exact values matter.
- Small multiples only when labels and scale remain clear.
- Coverage notes near any chart whose interpretation depends on partial data.
- Inspection interactions for dense or meaningful charts where exact values matter.
- Hybrid render for any labelled chart: shape in SVG, labels in HTML (see below).

Avoid:

- Pie, donut, gauge, radar, 3D, and decorative chart forms.
- Color-only encoding.
- Overloaded dashboards where every chart competes equally.
- Unlabeled axes or unlabeled time ranges when the reader must compare eras.

**Draw the shape in SVG, the labels in HTML.** A chart whose SVG has a wide `viewBox`
shrinks its own text into illegibility at narrow container widths — a `fontSize="10"` label
on a 1000-unit viewBox renders at roughly 5px in a 560px column. So a labelled chart should
draw *shape only* in the SVG (ridges, bars, lines, hover targets), stretching to fill a fixed
box (`preserveAspectRatio="none"` with `vectorEffect="non-scaling-stroke"` so strokes stay
crisp at any width), while every label is real HTML positioned by percentage and rendered at
true rem sizes. When the chart is purely dots-and-labels (scatters, heatmaps), drop the SVG
entirely and position everything in HTML — a non-uniformly scaled SVG squashes round dots and
portraits into ellipses. This is already the render for `MinuteRidge`, `HistorySkyline`,
`FinishTimeline`, `CoverageMatrix`, the index scatters, and the career sparklines; it is the
default for any new labelled chart, not a per-surface trick.

Research rationale: NN/g recommends length and 2D position for quick quantitative interpretation, and treats color as a supporting cue rather than a primary magnitude encoding: https://www.nngroup.com/articles/dashboards-preattentive/

## Guided Prompt Design

Guided prompts should feel like curious trails.

Good pattern prompt structure:

- Ask a concrete question.
- Show one supporting signal or short reason.
- Link to the evidence set.
- Include coverage if the prompt depends on partial scorer, minute, assist, or lineup data.

Examples:

- "Were late goals really an era trait?"
- "Which opponents stayed awkward away from home?"
- "Did European weeks change league form?"
- "Where did this manager's record bend: home, away, or cups?"

Avoid:

- "Discover insights" generic copy.
- Hot-take labels.
- Claims that do not expose their fixture set.

## Trust And Coverage UI

Coverage appears at decision points.

Show trust context when a user is about to interpret:

- Player goal totals: recorded goal-event coverage.
- Appearance totals: lineup coverage.
- Goal-minute charts: number of goals with recorded minutes.
- Assist partnerships: assist coverage.
- Myth-testing: coverage and slice definition.
- Records: competition scope, official vs unofficial, date range if relevant.

Keep notes short in the main flow. Deeper methodology belongs on supporting pages or expandable details.

## Copy Voice

Curious guide, not pundit. The finalized copy direction is **Floodlit Guide**: refine the
existing voice rather than pivot — precise about the record, romantic only about its reach,
and silent where a number speaks for itself.

**House style in one line:** precise about the record, romantic only about its reach, and
silent where a number speaks for itself. The model sentence is the transfers coverage line —

> "…many historical fees were never disclosed, so the money is a floor and the early years
> sit flat on the line."

— which states a hard data limitation *and* paints it in one breath, without a single
adjective of hype. Every sentence in the product should either read like that one or get out
of the way.

Voice traits:

- Precise.
- A little romantic about football history.
- Transparent about coverage.
- Confident in structure, cautious in claims.

One voice is wrong; assign a register per surface:

- **Authored heroes** — Floodlit Guide: one true, evocative line, earned from place and span,
  never hype. ("A century and a half of business, in and out"; "managers, two cathedrals".)
- **Questions / myths** — Knowing Companion: dry wit allowed, a point of view about the
  *question* but never the *answer*. ("Do United really score late?")
- **Records** — Opta framing: scope, reach, and comparison do the work; no adjectives.
- **Result reporting** (scorelines, W-D-L, tables) — Instrument: neutral labels; the objects
  carry the meaning.
- **Coverage / slices / labels / hints** — Archivist: clinical, exact, no romance, no filler.
  Absence of voice *is* the trust signal.

**Wit is quarantined.** Personality and any point of view appear only on heroes and
questions/myths. They never touch a scoreline, a record, a win-rate, or a coverage note —
our credibility is that the numbers are not spun.

**Universal rules (every register):**

- **Coverage honesty over confidence.** Where data is partial, the claim is hedged and the
  slice is shown. "There is a signal here, but it changes by era" beats any verdict.
- **No hype lexicon, anywhere:** ultimate, definitive, insane, unbelievable, staggering,
  astonishing, must-see, everything-you-need.
- **Never restate a heading or a visible number in the body** (the "one element per fact"
  rule, applied to words).
- **British English**, football vocabulary, the club's historical labels (Newton Heath,
  eras, grounds, competitions) used where they aid scanning.
- **Numbers are mono** (`stat-num` / IBM Plex Mono) — write so figures sit as discrete
  tokens, not spelled into prose.

Good:

- "There is a signal here, but it changes by era."
- "Recorded goal minutes show the late surge most clearly after..."
- "Result data is complete; lineup coverage is still growing."

Avoid:

- "Ultimate", "definitive", "insane", "unbelievable", and the rest of the hype lexicon.
- Restating headings or visible figures in body copy.
- Verdict-heavy claims where coverage is partial.
- Wit or adjectives anywhere near a result, record, or coverage note.
- List-shaped or instruction-shaped hints ("Elo, eras, records") where a specific,
  record-anchored line would say what the reader will actually find.

Punctuation convention: the **spaced em dash** ` — ` is the house connective break and is
load-bearing in the best sentences — use it, sparingly. Ranges take an **unspaced en dash**
(`1886–87`, `2022–24`). Never an unspaced em dash mid-word. (This supersedes the earlier
"avoid em dashes" guidance, which contradicted the live copy.)

## Accessibility And Readability

Data readability wins.

Rules:

- Maintain strong contrast on paper and photographs.
- Do not use color alone for W/D/L or chart categories.
- Keep focus states visible against pitch and panel surfaces.
- Preserve numeric alignment for tables.
- Ensure compact rows still have adequate tap targets on mobile.
- Keep labels visible where a chart needs interpretation.

## Implementation Alignment

Current code already establishes useful conventions:

- `app/globals.css` defines the palette and typography. `app/paper.css` owns the newspaper layouts.
- `components/FixtureLedger.tsx` shares results between the front page and the archive.
- `components/WdlBar.tsx` and `components/ResultBadge.tsx` provide reusable record/state vocabulary.
- `components/charts.tsx` contains the existing server-rendered SVG charts and should evolve into shared chart types plus static fallbacks.
- `/analytics` includes a data-depth ledger, which should become a core trust pattern.
- Player and match pages already include coverage caveats in the flow.

Future UI work should formalize these conventions into reusable components before inventing new one-off surfaces.

But generalise the *pattern*, not the component. Share an object only when the subject's unit
of meaning is identical — win rate for a manager, an opponent, and a season all flow through
one `IdentityPlate` via a `headline` override — and keep it bespoke when that unit changes: a
player's goals-led `PlayerPlate`, a record card whose figure is an attendance or a goal tally
(`RecordCards`), `ManagerSparkbar` versus `CareerSparkline`. Forcing a shared component to
almost-fit a different unit of meaning is worse than an honest one-off. The durable thing is
usually the intent — answer → figure → evidence — not the markup.

On phones, a player page uses the **identity-band** composition: a shallow
portrait or initials block beside the name, one dominant record figure, and a
compact supporting-stat band. The first and latest recorded appearances belong
at the top of the active Career tab, not inside the plate. Desktop keeps the
full career arc. This is a player-specific pattern until another entity type is
proved on its own data shapes.

Chart System implementation should keep `components/charts.tsx` as the shared primitive/type layer and static fallback home, add hand-drawn inspectable chart components beside it (`components/charts/`), and evolve `components/ChartPanel.tsx` as the reusable server-compatible frame for legends, value callouts, coverage, and evidence links. The first inspection target should be the Elo rating chart on `/analytics`, followed by homepage Elo and season trend charts after the API settles. See `docs/adr/0004-hand-drawn-charts-replace-recharts.md` (superseding 0001) for the rendering decision.

Page code should import UnitedStats chart components, not plot internals. `PlotShell`, `plot.ts` and `ChartInspector` are the rendering engine behind the Interactive Chart Layer; UnitedStats components own the visual language, tooltip behavior, evidence affordances, color semantics, and data contracts.

The first interactive components are `InspectableTimeSeriesChart`, `InspectableBarChart`, and `EloRatingChart`. `InspectableTimeSeriesChart` is the reusable line/area primitive with Quiet Analyst Tooltip, baseline, axes, highlights, and responsive behavior. `InspectableBarChart` is the reusable bar primitive for comparisons, distributions, and records. `EloRatingChart` is the domain wrapper that formats Elo labels, applies the 1500 baseline, and carries peak, trough, and current rating context.

When an inspectable bar datum has a real evidence URL, the bar may navigate to that evidence route
and the Quiet Analyst Tooltip should say so. Do not add chart links unless the datum maps cleanly
to a season, match set, player, opponent, manager, or source-backed evidence page.

For Elo inspection, the Quiet Analyst Tooltip should show a reader-facing date or season label,
the formatted rating, and the movement from the previous point when available. If a chart datum
also maps to a fixture, the tooltip may add opponent/result context and an evidence affordance,
but the first pass can stay with date, rating, and movement while the query contract is extended.

Migration should be incremental. Keep `AreaChart`, `Bars`, and `Sparkline` intact as static
fallbacks and migration scaffolding while the interactive components were introduced. The
homepage, analytics, questions, odds, travel, and player chart modules now use the interactive
layer where inspection improves reading. Revisit whether static primitives should be retired
after the interactive coverage is broad enough; `Sparkline` may remain useful as a tiny no-JS
primitive for dense tables.
