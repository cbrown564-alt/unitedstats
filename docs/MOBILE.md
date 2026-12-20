# Mobile Experience — Wishlist & Roadmap

## Sunday Paper

The masthead links home. Search opens the same dialog as on desktop. Four other sections stay in view below the masthead. The Form Book puts search and filters above the list and moves the form strip above the results. Keep every fixture reachable with a touch or a keyboard. See [DESIGN.md](../DESIGN.md) for the shared presentation.

## Historical notes

Earlier layouts and proposals below are retained for context. The Sunday Paper direction supersedes conflicting guidance.

## Previous archive and homepage behavior — 29 September 2026

Search is visible directly in the homepage and Matches page at phone widths. The floating controls remain shortcuts. Archive summaries default closed so controls and fixtures appear earlier. Shared records collapse secondary match details, link players and show onward stories. Stories have a persistent exit. Reduced motion never requires video playback.


**Status:** Wave 0–2 and the post-launch player-detail/navigation pass are
implemented. Cross-cutting polish and optional second-screen modules remain.
Captured 2026-06-30; revised through the post-launch pass 2026-07-14.
**Foundation shipped:** app-like mobile shell — floating glass-pill bottom nav
(home / section picker / search / menu), swipe-to-dismiss nav sheet, search overlay
sliding from the top, safe-area padding, a first density pass, sticky subnav offsets,
match-detail mobile hero polish, and **narrow-shell layout** (sm–lg: pill/sheets capped
to phone width so half-screen desktop doesn't inherit full-bleed mobile chrome). Desktop
(lg+) keeps the collapsible sidebar unchanged. See `components/mobile/`, the `mobile-*`
rules in `app/globals.css`, and `lib/navSections.ts`.

### Completed phases

| Phase | Shipped | Highlights |
|---|---|---|
| **Foundation** | pre-roadmap | Glass-pill bottom nav, nav sheet, search overlay, safe-area padding, narrow-shell cap |
| **Wave 0** | 2026-06-30 | `MatchFlow` + `HistorySkyline` label tiers; sheet exit animations; `ShareCite` on lists/search/compare/detail; search-first home; `DetailBreadcrumb` |
| **Sheet Phase A** | 2026-06-30 | Reusable `BottomSheet` — exit animation, focus trap, swipe dismiss; consumed by nav + filters |
| **Post-Wave 0 polish** | 2026-06-30 | Narrow-shell pill search; mobile search UX; transparent sticky breadcrumb on heroes |
| **Wave 1 — filter sheet** | 2026-06-30 | Matches search + filters in the floating pill below lg; filter sheet via `BottomSheet`; desktop keeps `MatchControlDeck` |
| **Wave 1 — match-detail disclosure** | 2026-06-30 | `MatchSectionTabs` on mobile; hero + `MatchFlow` first; teamsheet in Match tab scroll; desktop `<details>` for secondary sections |
| **Wave 1 — register primitive (partial)** | 2026-06-30 | `DataTable` `registerCards` + `LeagueTable` mobile rows — **leaderboard** for ranked lists (`/players`, `LeagueTable`, manager bounce); **metrics** for timelines and coverage grids (`PlayerSeasonTable`, `/data`). |
| **Wave 1 — seasons cards** | 2026-06-30 | `/seasons` mobile card stream — sticky decade headers below JumpRail; desktop grid table at `sm+`. (2026-11-10: one responsive `SeasonLedgerGrid` now renders both layouts.) |
| **Wave 1 — analytics chapters** | 2026-06-30 | `/analytics` mobile `ChapterPager` — one ChartPanel (or EloHero / records block) per viewport-height slide, horizontal scroll-snap + dot indicator; desktop three-act layout unchanged at `sm+`. |
| **Wave 2 — match ledger cards** | 2026-07-01 | `MatchNightCard` below `sm` — thin two-row register rows in `MatchList`: row 1 score (beside result strip) · opponent · date right; row 2 competition (+ cup round). No W/D/L badge; league game numbers hidden; no attendance on `/matches`; season via `MatchGroups` headers only. Desktop rows unchanged at `sm+`. |
| **Wave 2 — sheet Phase B preview** | tried · cut | `MatchPreviewSheet` built then removed — goals-only peek insufficient vs full match page (lineup, fast load). Lists navigate directly. |
| **Wave 2 — TonightHero evolution** | 2026-07-01 | Subtle top-right `↻ another night` (curated pool); on-this-day framing polish; hero pin removed for live date selection. |
| **Post-launch navigation** | 2026-07-14 | Five primary sections in the sheet; Managers, Analytics, Transfers, and Data under a native More disclosure with scroll-safe expansion. |
| **Post-launch player detail** | 2026-07-14 | Identity-band composition below `sm`; one headline figure, compact supporting measures, and appearance endpoints at the top of the Career tab. |

This doc is the durable home for the mobile redesign: the scene reframe, the full
wishlist organised by theme, and a sequenced roadmap with rough effort/impact. Read it
alongside `DESIGN.md` (the product's design thesis) — nothing here overrides those
principles; it applies them to the phone.

### Three viewport tiers (don't conflate them)

The shell is **not** binary phone vs desktop. Three tiers matter for layout and QA:

| Tier | Breakpoint | Shell | Layout notes |
|---|---|---|---|
| **Phone** | `< sm` (&lt; 640px) | Mobile pill + sheets | Full-bleed sheets and overlay; home may show `MobileSearchPrompt` above the foundation plate. |
| **Narrow shell** | `sm`–`lg` (640px–1023px) | Same mobile components | Half-screen desktop, tablet landscape — pill capped to ~26rem and centred. **Section picker + inline search field** in the pill (results pull up above it); no hamburger (section dropdown opens the nav sheet). Home search prompt hidden. |
| **Desktop** | `lg+` (≥ 1024px) | Collapsible sidebar | Inline `SearchCommand` on home; no bottom pill. |

**Why narrow shell exists:** below `lg` we correctly hide the sidebar, but a resized
desktop browser can be 700–960px wide and *tall* — not a phone. Without the cap,
phone-tuned `rem` sizing and `inset-inline: 0` sheets read as massively oversized.
Narrow shell is the same interaction model with phone-proportioned chrome.

**QA matrix:** always verify mobile changes on (1) a real phone, (2) a half-screen
desktop window in the sm–lg band, and (3) full desktop at lg+. **Agent workflow:** any
UI change on this track must be confirmed with a screenshot shown to the user — see
`AGENTS.md` (Playwright via `scripts/shot.mjs`, phone width 390×844 unless the change
targets narrow shell or desktop).

---

## 0. The reframe: who's holding the phone, and when

`DESIGN.md`'s scene is the **evening deep-dive on a laptop/tablet** — dim room, willing
to follow a trail. Mobile is a *different scene*, and most of this wishlist falls out of
naming it honestly:

- **The argument-settler.** A mate makes a claim in a group chat. Phone out, look it up,
  share the answer back in. Fast in, fast out, shareable.
- **The second screen.** A United match is on; the phone carries the **historical lens**
  — what happened here before, the record against this opponent, on-this-day parallels.
  Not live scores or post-match recaps; people already have FotMob for that.
- **The daily ritual.** "On this day", a surprising record, a changed stat — a thing
  worth opening for 30 seconds while the kettle boils.
- **The fragmented browse.** Train, queue, sofa — one hand, intermittent attention,
  possibly bad signal.

None of these is "sit down and audit the ledger". They're **in-the-moment, social,
triggered by an external event**. Mobile leans harder on *answer-first*, *share*,
*reversible exploration*, and *search* than desktop does.

### Persona priority (when they conflict)

**Search first.** This is a place people come when they want to find something about
the past they couldn't elsewhere. The argument-settler is the primary mobile persona;
everything else is secondary.

When above-the-fold space or engineering priority conflicts:

1. **Search** — one tap from the pill, fast path to an answer, share on the answer.
2. **Argument-settler** — search → answer → share (link + OG unfurl is sufficient).
3. **Fragmented browse** — reversible trails, sheets, scroll restoration.
4. **Daily ritual** — on-this-day / surprise modules on home, when they earn the space.
5. **Second screen** — optional historical thread when something is happening today; never
   compete with live-score apps on fixtures, kick-off, or "what just happened".

**Restraint:** connecting today's live context to the archive (e.g. "United have won
here 7 of the last 9" while a match is on) is a nice second-screen or repeat-visitor
touch. Building toward FotMob-style match-day takeover, upcoming-fixture surfaces, or
post-match freshness feeds is **feature creep** — out of scope.

### Success signals (lightweight)

| Persona | Signal |
|---|---|
| Argument-settler | Share taps; search-to-share time |
| Fragmented browse | Sheet dismiss without losing place; scroll restoration |
| Daily ritual | Return visits; on-this-day / surprise module taps |
| Second screen | Historical-context module engagement during match windows (if shipped) |

---

## 1. Wishlist by theme

### 1.1 Mobile home — search-first, `TonightHero` evolved

Desktop home leads with `HistorySkyline` + search. Mobile home is **not** a miniaturised
desktop hero and **not** a live-score feed. It is:

1. **Search within immediate reach** — the pill's search button (and overlay) is the
   primary entry for the argument-settler on **phone and narrow shell**. On phone only,
   `MobileSearchPrompt` on the foundation plate is an extra affordance; from `sm` up
   (still below `lg`) the pill alone is enough — avoid duplicating search CTAs in the
   page body. Consider elevating search further: default overlay from home, long-press on
   the pill, or a "settle it" mode tuned to records / streaks / H2H.
2. **`TonightHero` + foundation, evolved** — the spark/foundation fusion already on
   `app/page.tsx` is the right bones. Extend it thoughtfully, not wholesale replace it.

**When "today" modules earn space:**

- **On-this-day** — when the calendar date has significant United history,
  `TonightHero` already leads with it (`greatNights()` tier 1). Keep and polish.
- **Classic served night** — on many dates there are *no* matches on this day in the
  archive, or none worth leading with. The curated rotating pool (`↻ another night`) is
  *more useful* than forcing empty "today" feed tiles. Don't show on-this-day chrome on
  days with nothing to say.
- **Surprise record / recently changed evidence** — add as home modules only when they
  add honest value, not as permanent filler. A quiet second row below the hero, not a
  competing feed.
- **Historical thread during a live match** (optional, restrained) — if we surface
  anything during an active United match, it is *archive context* (venue record, H2H,
  on-this-day parallel), not kick-off, line-ups, or full-time. Ship only if it reads as
  lens, not live tracker.

- **Match lists on mobile (ledger, not feed)** — match lists are primarily **scan-and-find
  ledgers**, not FotMob-style fixture feeds. Below `sm`, `MatchList` renders `MatchNightCard`
  rows: score-first beside the result strip, opponent, compact date (`dd/mm/yyyy`) right on
  row 1, competition on row 2. No floodlit plates on list items — hero language stays on
  `TonightHero` and match detail. Home recency lists omit season; `/matches` groups by season
  header (`MatchGroups`). **Rejected:** full-bleed floodlit list cards (visual noise, poor
  scan density); sheet preview with goals-only timeline (insufficient pay-off vs full page).

> North-star framing: mobile home is **search-first** with a **conditional** timely
> spark (`TonightHero` when the date earns it, classic nights when it doesn't); desktop
> home stays the exploration console.

### 1.2 Navigation & wayfinding in a deep archive
The glass pill + nav sheet is a strong shell. The pill keeps **two essentials** on every
page: the **section picker** (opens the nav sheet) and **search**. A separate menu
hamburger was dropped — the section control already opens sections. On **phone**, search
is an icon that opens the top overlay; on **narrow shell** (sm–lg), search is an inline
field in the pill with results pulling up above it.

The harder mobile problem is **not getting lost six taps deep**.

The current section order matches desktop: Stories, Discover, Matches, Seasons,
and Players are primary. Managers, Analytics, Transfers, and Data are under
**More**. The expanded group scrolls inside the bottom sheet when it exceeds the
available height; its native summary is excluded from swipe-dismiss capture.

- **Phased sheet strategy** — don't jump straight to intercepting routes:
  - **Phase A:** Reusable bottom-sheet primitive (exit animations, focus trap, swipe
    dismiss) — unblocks filter sheet and quick previews. ✅
  - **Phase B:** List → detail preview in sheet without route interception — **tried and
    cut** (2026-07-01). Goals-only preview was not enough pay-off; full match page loads
    fast and carries lineup + ledger. Revisit only if a richer peek (hero + flow + lineup
    snippet) is designed deliberately.
  - **Phase C:** Full stacked drill-down via intercepting/parallel routes — **deferred**.
    Not warranted unless a sheet preview pattern returns with clear user value.
- **Stacked sheet drill-down** (Phase C goal) — tapping a match in a list opens it as a
  bottom sheet *over* the list. Deferred with Phase B cut; standard navigation + back stack
  is the current model.
- **Edge-swipe back** that respects the real back-stack, with a peek of the previous
  surface.
- **Reachability** — keep high-value actions (search, back) off the top-of-screen reach;
  the bottom-anchored pill is the right instinct, extend it.
- **"Where am I" breadcrumb context** — a thin sticky line on detail pages
  (e.g. *Seasons › 1998–99 › this match*) so deep links from a shared screenshot orient
  a cold visitor.
- **Pinned-section swipe** — horizontal swipe between a page's pinned sections (match-detail
  tabs, player career tabs) with a segmented indicator.

### 1.3 Reading & density, page by page
The "answer-object first, raw ledger as auditable appendix" principle matters *more* on
mobile, where the ledger is unscannable.

- **Match detail** — hero + `MatchFlow` first; teamsheet pitch and full event ledger
  collapse behind progressive disclosure.
- **Match lists** — ✅ mobile ledger cards (`MatchNightCard` in `MatchList`, below `sm`).
  Desktop keeps dense rows. See §1.1 for the ledger-not-feed principle.
- **Player / manager / opponent tables** — on narrow viewports, drop the horizontal-scroll
  table in favour of a register list. **Ranked registers** (players, managers, opponents
  sorted by a measure) must preserve **column scan on the active sort** — same rhythm as
  `Leaderboard` / `IndexRow`: rank · identity · headline figure; quiet subline under the
  name, not a multi-metric stat grid per row. **Timelines and season splits** can use a
  labelled metrics grid when every field earns its place. Lead with the computed answer
  (`HaulCards`, `RecordCards`, `Leaderboard`); keep the sortable register as the appendix.
- **Shared responsive register primitive** — ✅ landed on `DataTable` (`registerCards`,
  `registerLayout`: `"leaderboard" | "metrics"`). Column `card` roles opt rows in;
  `registerSubline`, `registerFigureTone`, and `registerHref` configure leaderboard mode.
  Table unchanged at `sm+`. Wire remaining consumers: `LeagueTable`, `/data`, question
  modules. Do **not** use a stat-dashboard card for ranked lists — fans scan the sort
  column, not a profile grid.
- **Player detail** — below `sm`, use the identity-band composition proved on
  Rooney: shallow portrait or initials block, name and career line, one dominant
  figure, then a two-column support band. First/latest appearance evidence sits
  at the top of the active Career tab. At `sm+`, keep the full portrait and
  career arc. Do not spread this markup to managers, opponents, or seasons until
  one of those subjects is proved on its own representative data shapes.
- **Seasons scroll** — a card-based momentum stream with sticky era/decade headers, not a
  wall of rows.
- **Analytics chapters** — one question per screen-height chapter (chart + interpretation +
  coverage), swipeable between chapters. `ChartPanel` becomes the vertical-rhythm unit.
- **Filter bars** (`MatchFilterBar`, `FacetCombobox`) → a bottom-sheet filter panel with
  applied-filter chips, instead of a cramped inline row. Lands on Phase A sheet primitive.

### 1.4 Data viz on touch
The "shape in SVG, labels in HTML" rule (DESIGN.md) is the foundation. Mobile adds the
**touch + small-width** problems.

- **Flagship label collision pass** — `MatchFlow` and home `HistorySkyline` share the
  same failure mode (colliding x-axis / event labels on narrow viewports). Fix as one
  Wave-0 track: mobile label tiers (fewer labels by default, tap-to-reveal, stacked lanes
  or compact event list below threshold).
- **MatchFlow** (named pain point) — tighter lane-staggering at narrow widths;
  tap-a-dot-to-reveal-label on busy matches; or content-swap to a compact stacked-scorer
  read below a width threshold while keeping the coloured lead bar.
- **Touch inspection replaces hover** — the Quiet Analyst Tooltip needs tap-to-pin /
  tap-elsewhere-to-dismiss, with a touch target larger than the SVG point.
- **Small-multiple legibility audit** — `MinuteRidge`, `CoverageMatrix`, the index
  scatters, career sparklines: verify each reads at 360px; swap to vertical/paged layout
  where it doesn't.
- **Charts horizontally pannable** where the x-axis is genuinely long (Elo over 135 years),
  with a sticky y-axis — a deliberate, well-handled horizontal scroll, not an accidental
  overflow.

### 1.5 Gestures & motion

**Gesture priority** — several gestures compete on the same surfaces; define ownership
before shipping:

| Priority | Gesture | When active |
|---|---|---|
| 1 | Vertical scroll | Always, unless at scroll top |
| 2 | Pull-to-refresh | Scroll top only (home, match detail revalidation) |
| 3 | Horizontal section swipe | Hero / tab region only (match-detail tabs, analytics chapters) |
| 4 | Edge-swipe back | When no sheet is open |
| 5 | Sibling swipe (`Pager`) | Disabled while a sheet is open |
| 6 | Sheet swipe-dismiss | On sheet grab handle / backdrop |

- **Pull-to-refresh** on home and match detail (re-fetch revalidated evidence).
- **Swipe between siblings** (next/previous match, next season — the `Pager` made tactile)
  and **between pinned sections** (see 1.2).
- **Sheet choreography** — enter *and* exit animations; shared-element transitions where a
  list card "expands" into its detail hero. Respect `prefers-reduced-motion` (already in
  `globals.css`); no haptics when reduced motion is on.
- **Section micro-interactions** — quiet, state-based, within DESIGN.md's 150–250ms /
  no-bounce rules. Skeleton/shimmer for chart panels on slow networks so layout doesn't jump.
- **Haptics** on key confirmations (pin a section, copy link) where supported — restrained,
  like the motion.

### 1.6 Share-native & the social loop
The authored half is already built — OG cards in the site's own faces (Archivo + Plex
Mono), the Share-only control grammar. **`ShareCite` already wires `navigator.share`**
on plates and match detail; link share + good OG unfurl is **sufficient** — we are not
pursuing per-object share images (attaching card files caused duplicate pastes on macOS;
the link already unfurls to the route's OG card).

- **Extend `ShareCite` coverage** — lists, record cards, search results, question modules,
  compare answers: every answer-object gets the same one-tap share affordance.
- **"Settle it" entry point** — search result → answer → share, as a deliberate fast path
  (pairs with search-first home, §1.1).
- **Deep-link landing polish** — two distinct problems when someone taps a shared link:
  1. **Orient** — "Where am I?" (breadcrumb, §1.2).
  2. **Hook** — answer-object visible without scroll; share CTA in reach. Breadcrumb alone
     doesn't convert a WhatsApp tap into a reader.

### 1.7 Answer surfaces beyond match detail
Argument-settlers often land on share-native pages that aren't match detail. These need
the same mobile reading treatment (answer-first, progressive disclosure, share on the
answer):

- **Question modules** (`/questions/*`) — long vertical pages (~10k px on mobile). Lead
  with the chart/answer per module; collapse methodology and raw tables. Pacing aids
  between modules (sticky chapter nav or section breaks).
- **Compare flows** (`/compare`, `CompareTable`) — especially painful on narrow viewports;
  card rhythm for the comparison answer, ledger as appendix. High share value when
  settling "who was better" arguments.
- **Explore / surprise / leaderboard surfaces** — answer-objects (`Leaderboard`,
  `RecordCards`) already lead; ensure share + mobile density on the rows that get
  screenshotted.

### 1.8 Performance & resilience
- **Perceived performance on 4G** — prioritise the answer-object's first paint; defer
  charts/ledger. Static rendering + revalidation is the backbone. Explicit React
  `Suspense` / streaming boundaries on match detail and player pages — not just visual
  skeletons.
- **Image/card weight budget** for full-bleed heroes — atmosphere must not cost a second
  on cellular.
- **Graceful partial-data states** — the "render only the facets the data can fill" rule
  matters more when every pixel counts; no empty tiles.

### 1.9 Ergonomics & accessibility
- **Tap targets** — the 44px coarse-pointer lift exists; audit dense rows and chart dots
  against it.
- **One-handed reach** — keep primary actions in the bottom third; extend the pill's logic.
- **Dynamic type / text scaling** — dense tables must survive a larger system font.
- **Outdoor / sunlight contrast** — deferred decision. `DESIGN.md`'s scene is a dim room;
  second-screen use may happen in lit rooms. Revisit when touching surfaces; may need
  stronger ink tiers or a high-contrast bump — not necessarily full light mode.

### 1.10 Technical footnotes (capture early)
- **iOS Safari** — bottom pill + virtual keyboard, `100dvh`, sticky subnav with nested
  overflow: test on real devices, not just 390px viewport audits.
- **Narrow shell (sm–lg)** — half-screen desktop Safari is a common dev/review posture;
  rules live in `app/globals.css` under the `mobile-shell-max-width` comment block. Pill
  search uses `pillSearch` on `SearchCommand` (`MobileBottomNav`). Don't regress full-bleed
  phone layout below `sm` when editing sheet/pill CSS.
- **`prefers-reduced-motion`** — sheet choreography and haptics must respect it (see §1.5).
- **Screenshot tests** — add for `MatchFlow` and `HistorySkyline` on high-event / full-span
  data after the label-collision pass.

---

## 2. Roadmap

Effort: **S** (hours–1 day) · **M** (a few days) · **L** (a week+ / architectural).
Impact weighted toward argument-settler and fragmented browse.

### Wave 0 — Fix-its & quick wins ✅
*Shipped 2026-06-30. Tap-target audit and screenshot tests remain as footnotes.*

| Item | Effort | Impact | Notes |
|---|---|---|---|
| Flagship label collision pass — `MatchFlow` + `HistorySkyline` (1.4) | S–M | **High** | ✅ Mobile label tiers + compact event list / pinned edge labels. |
| Sheet exit animations (1.5) | S | Med | ✅ `useAnimatedOverlay` + symmetric exit on nav/search sheets. |
| Extend `ShareCite` coverage (1.6) | S–M | **High** | ✅ Lists, search results, questions, compare, detail plates. |
| Search prominence on home (1.1) | S | **High** | ✅ Pill + overlay; `MobileSearchPrompt` phone-only. |
| Tap-target + reachability audit (1.9, 1.2) | S | Med | Partial — 44px lift exists; full audit deferred per surface. |
| Deep-link landing — orient + hook (1.2, 1.6) | S–M | Med | ✅ `DetailBreadcrumb` sticky orient line; hook per page. |

### Wave 1 — The reading track
*Incremental, page-by-page. Rows ship independently.*

| Item | Effort | Impact | Notes |
|---|---|---|---|
| Sheet primitive Phase A (1.2) | M | **High** | ✅ `BottomSheet` in `components/mobile/`. |
| Match-detail progressive disclosure (1.3) | M | **High** | ✅ `MatchSectionTabs`; hero + MatchFlow first; teamsheet/ledger behind tab/disclosure. |
| Tables → card/list via shared register primitive (1.3) | L* | **High** | *Mostly done ✅ — `DataTable` + `LeagueTable`; `/players`, `PlayerSeasonTable`, `/data`, manager bounce wired. Any new `DataTable` sites inherit the primitive. |
| Filter → bottom-sheet + applied chips (1.3) | M | Med | ✅ Filter button in pill on `/matches`; sheet via `BottomSheet`; page deck hidden below lg. |
| Touch chart inspection (1.4) | M | Med–High | ✅ Tap-to-pin/dismiss + bigger targets on shared inspectable charts (`useChartPin`). |
| Answer surfaces — questions + compare (1.7) | M | **High** | ✅ Breadcrumbs, mobile appendix (definition/coverage), compare measures disclosure. |
| Seasons scroll → cards w/ sticky era headers (1.3) | M | Med | ✅ card stream (responsive `SeasonLedgerGrid`); sticky `season-decade-header` below JumpRail. |
| Analytics chapters (1.3) | M–L | Med | ✅ `ChapterPager` — one question per viewport slide, swipe + dots. |

### Wave 2 — Structural polish ✅
*Shipped 2026-07-01. Match lists simplified after review — ledger first, not atmosphere.*

| Item | Effort | Impact | Notes |
|---|---|---|---|
| `TonightHero` home evolution (1.1) | M | Med–High | ✅ Re-roll (top-right, subtle), on-this-day framing, pin removed. Live-match thread deferred. |
| Sheet Phase B → C — list drill-down (1.2) | L | **High** | **Cut** — goals-only sheet preview removed; Phase C deferred. |
| Match list mobile cards (1.1 / 1.3) | M | Med | ✅ Two-row ledger cards — score + strip, date right, comp row 2. Floodlit list cards rejected. |

### Deferred — platform / install framing
*Revisit later. High effort, uncertain payoff for this audience. Does not gate reading
polish or search-first work.*

| Item | Notes |
|---|---|
| PWA (installable home screen) | Manifest, icons, standalone splash |
| Push notifications (on-this-day) | Needs infra + opt-in; niche install rates |
| Offline / cached reading | Service worker over static pages |
| Voice search | Patchy Safari support; search is already one tap |

### Cross-cutting (thread through every wave, don't batch)
- **Perceived performance** (1.8) — answer-object first paint, `Suspense` boundaries,
  skeletons on slow nets. M / Med–High.
- **Pull-to-refresh + sibling/section swipe** (1.5) — M / Med. Respect gesture
  priority table; land with home evolution and pinned sections respectively.
- **Dynamic type** (1.9) — S–M / Med. Verify as each surface is touched.
- **Outdoor contrast** (1.9) — decision deferred; revisit when second-screen modules ship.

---

## 3. Recommended path

1. ~~**Wave 0 in full**~~ — done.
2. ~~**Sheet Phase A**~~ — done; filter sheet is the first new consumer (also done).
3. **Wave 1 reading track** — page-by-page, in roughly this order:
   - ~~Filters → bottom sheet + applied chips~~ — done.
   - ~~Match-detail progressive disclosure~~ — done.
   - ~~Shared register primitive~~ — done for current surfaces (`DataTable`, `LeagueTable`, `/players`, `PlayerSeasonTable`, `/data`, manager bounce).
   - ~~Touch chart inspection~~ — done.
   - ~~Answer surfaces (questions + compare)~~ — done.
   - ~~Seasons scroll → cards w/ sticky era headers~~ — done.
   - ~~Analytics chapters~~ — done.
4. ~~**Wave 2**~~ — done. `TonightHero` re-roll; mobile match ledger cards; sheet preview
   tried and cut (see completed-phases table).
5. **Ignore deferred platform work** until there is an explicit decision to pursue install /
   push — it shouldn't gate anything above.

**Sequencing risk cleared:** sheet primitive landed — register/card work did not need
intercepting routes.

### What's remaining

*Ordered by likely value; nothing here blocks the current mobile shell.*

**Product / UX (optional)**
- Live-match **historical thread** on home (§1.1) — archive context during an active United
  match; needs fixture detection + restrained copy. Out of scope for live-score takeover.
- **Home layout** — all-time record competes with "Latest results" for scroll depth on
  phone; may deserve reorder or a tighter home recency module (not yet designed).
- **Surprise / changed-evidence** home modules (§1.1) — only when they earn space.
- **Search elevation** — default overlay from home, long-press pill, or "settle it" mode
  (§1.1 / §1.6).

**Navigation & gestures (§1.2, §1.5)**
- Edge-swipe back with real back-stack peek.
- Pinned-section horizontal swipe (match-detail tabs, etc.).
- Pull-to-refresh (home, match detail).
- Sibling swipe on `Pager` (next/previous match, season).
- Shared-element list→detail transitions — only if sheet preview returns.

**Reading & viz polish**
- Small-multiple legibility audit at 360px (`MinuteRidge`, `CoverageMatrix`, scatters).
- Horizontally pannable long-span charts (Elo) with sticky y-axis.
- Tap-target audit completion (partial — 44px lift exists).
- Dynamic type verification as surfaces are touched.
- Screenshot tests for `MatchFlow` / `HistorySkyline` on high-event data (footnote from Wave 0).

**Performance (§1.8)**
- Answer-object first paint; explicit `Suspense` / streaming on match detail and player pages.
- Chart panel skeletons on slow networks.

**Deferred platform**
- PWA, push (on-this-day), offline cache, voice search — see table below.

**Suggested next dive:** home layout (record vs recency), pull-to-refresh, or small-multiple
legibility audit — pick based on what annoys you in daily use.
