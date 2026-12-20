# Status

Living project status for Red Thread (repo: **unitedstats**). Updated 2026-12-20
against master `8824b81` (plus `housekeeping/status-refresh`). This document records the state visible in the code,
data, workflows and production. Product
principles and surface decisions remain in `PRODUCT.md` and `CONTEXT.md`; small
defects and polish belong in `BACKLOG.md`.

Figures marked *measured 2026-12-20* were re-run for this update. Anything else
carries the date it was last checked.

---

## At a glance

Red Thread is a working, data-backed Manchester United archive, live at
`https://utdred.com`. It ships the match record, entity and archive pages, a
public API and flat exports, five editorial stories, the rediscovery system and
a rendered 90-second film.

Since the last full status (July) three things changed underneath the product:

- **Hosting moved from Vercel to Cloudflare** (2026-10-07).
- **The framework moved from Next.js to Astro 7, with EmDash 1.5 as the
  editorial CMS** (cutover 2026-11-14; Next removed 2026-11-27). Editorial copy,
  curated nights and one story's stations are now edited in an admin, not in
  TypeScript.
- **Every player, opponent, season and manager page is prerendered and
  indexable again** (2026-11-10). Most match pages are not; see "Open now".

The migration is complete and production runs without attention: the weekly
data release and the nightly content snapshot both deploy by themselves. No
product work has landed since 27 November.

What has not changed is the audience picture. In the six weeks to 10 November
about 280 plausibly human visitors arrived, almost none returned, about 95% of
referrals came from search, and the stories were effectively unseen.
Representative-fan validation of the night-to-thread loop is still outstanding.

---

## Shipped product

### Record and data

*Measured 2026-12-20 from a fresh `npm run build:db` and `npm run validate`.*

- **6,049 matches across 127 seasons** (1886-10-30 to 2026-12-13), with
  **6,043** carrying a United lineup; six matches have none. 19,797 recorded
  match events.
- **984-player career register**, 1,133 entries in `players.json` and
  **1,967 transfers**, plus managers, opponents, league tables, stadiums, media
  attribution and source provenance.
- Canonical JSON compiles to a read-only SQLite database at build time, with
  Elo and other aggregates prepared in the same step. SQLite is not a
  production runtime.
- Public read-only API under `/api/v1/*`, CSV/JSON exports under `/dataset/*`,
  a coverage ledger at `/data`, and `/llms.txt` for machine readers.
- Structured corrections and feedback flows at `/corrections` and `/feedback`.

### Platform, publishing and operations

- **One Cloudflare Worker** serves `utdred.com`: prerendered pages, JSON
  exports and media as static assets, plus the EmDash admin, four live routes
  and redirects. D1 holds CMS content, R2 holds CMS uploads, KV holds admin
  sessions. `docs/ARCHITECTURE.md` owns the detail.
- **Hybrid rendering.** `/`, `/explore`, `/stories` and `/compare` are
  server-rendered from D1, so a publish shows at once. Everything else is
  prerendered and changes on deploy.
- **EmDash owns editorial content only**: page copy, curated nights, the stories
  shelf, question metadata, curated debates and cuts, transfer one-liners, and
  the ten stations of *A thread of nights*. Facts stay in `data/canonical/`.
  The `record-guard` plugin rejects content that names a record the data does
  not hold.
- **Deploys.** `.github/workflows/deploy.yml` is the only path to production.
  It runs on every push to master, including documentation-only merges.
  Cloudflare Workers Builds is disabled and must stay disabled: it once
  overwrote the CMS Worker with a static build.
- **Data release.** `enrich-results.yml` is scheduled for Mondays at 18:00 UTC
  (GitHub often starts it hours late): fetch
  results (openfootball, with a Wikipedia fallback for overdue league
  fixtures), enrich, validate, rebuild, commit and deploy.
  `npm run check:overdue` fails that run if a fixture is more than two days
  past with no result. `update-results.yml` is manual, for urgent corrections.
- **Content snapshot.** A publish in the admin triggers
  `publish-editorial.yml`, which snapshots production D1 to git and deploys. A
  nightly run catches a missed event and commits nothing when D1 and the seed
  agree.
- **Schema changes are manual.** CI does not apply the CMS schema to
  production. A change needs `scripts/emdash/apply-schema.mts` run by the
  maintainer with an admin token; until then publishes fail at the snapshot by
  design.
- **Measurement.** Umami pageviews and a small set of product events. Vercel
  analytics are gone.

### Live surfaces

| Surface | Current state |
|---|---|
| `/` | Silent 20-second Best/Ronaldo opening thread, then `TonightHero`, record skyline, search and rediscovery entry points. Live route |
| `/matches`, `/match/[id]` and `/record` | Filterable archive. A selected set of matches is prerendered with reviewed or bounded computed meaning before flow, lineups and receipts. Every other match opens in the `noindex` client reader at `/record` |
| `/players` and `/player/[id]` | Career register and leaders; every player page is prerendered and indexable |
| `/seasons/[season]`, `/manager/[id]`, `/opponent/[id]` | Entity histories with reason-first related-night rails; all prerendered and indexable |
| `/explore` | Discover doorway: authored questions and curated debates only. Live route |
| `/questions/[slug]` | Four promoted myths plus retained routable archive questions; archived material is not promoted |
| `/compare` | Curated debates only in the promoted UI; valid arbitrary pair URLs remain readable and unlisted. Live route |
| `/analytics` | Elo history, reliability and Monte Carlo season replay |
| `/transfers` | Season ledger and featured record deals |
| `/surprise`, `/on-this-day` | Reviewed match-night rediscovery; exact calendar moments with explicitly nearby fallbacks |
| `/notebook` | Ten reproducible archive questions compiled from SQLite, with a read-only editorial review script (`scripts/notebook-review.ts`) |
| `/your-united` | Supporter-selected season portraits, shared URL-fragment comparisons, calendar discovery, and opt-in local-storage preference |
| `/stories` | Editorial thread (live route) leading to five standalone, chrome-off, `noindex` chapters |
| `/_emdash/admin` | CMS admin: one editor, passkey sign-in, disallowed in robots |

The retired surface decisions still hold: `/history-changed`, `/collection`, and
`/embed` are gone; saved `/cut` receipts are unlisted and `noindex`; `/opponents`
redirects to search; `/questions` resolves to Explore; and the old `/journey*`
entry points redirect to canonical Stories URLs.

### Stories — five chapters

1. **Two No. 7s** — Best and Ronaldo across shirt, fifth-season peak, European
   Cup, and final goal.
2. **Eleven days in May** — the Treble's three must-win matches and the bench
   interventions that decided them.
3. **Fortress OT** — the post-1984 home-league lead-held run and its three
   rescued cracks.
4. **Fergie time** — three 2–1 comeback shapes across 1993, 1999, and 2023.
5. **A thread of nights** — ten authored archive knots from 1909 to 2024.

The shelf (titles, descriptions, order) comes from the EmDash `stories`
collection through `lib/journey.ts`. *A thread of nights* reads its ten
stations from EmDash `night` blocks, whose copy names record facts by token so
a wrong fact fails the render and the tests. The other four story bodies stay
in code: moving them would take about a dozen bespoke block types. Chapter
facts are pinned by `tests/journey.test.ts`.

### Rediscovery and mobile

- Charge × fadedness scoring in `lib/rediscovery.ts`, with optional era bias,
  powers entity rails, homepage suggestions, and `/surprise`.
- Visible rediscovery prompts lead with a recorded reason; generic “charged
  night” fallbacks are suppressed and player prompts require an appearance or
  contribution.
- Curated nights remain a deliberate editorial layer over the record rather
  than an automated “greatest matches” ranking.
- Mobile Waves 0–2 remain complete, with the five-primary/More navigation
  hierarchy and the player identity band. Remaining notes are optional
  refinement.

### Film and campaign assets

Unchanged since July; not re-inspected for this update.

- `red-thread-master-v8` is the current rendered master: **1920×1080, 30 fps,
  2,700 frames / 90 seconds**.
- Film facts are frozen from the canonical database by
  `scripts/generate-video-data.ts`; editorial emphasis lives in a separate
  featured-match manifest.
- The master uses an authored generated score, licensed/attributed media, no
  broadcast footage, a mute/caption composition, and a VTT caption file.
- Short and vertical distribution cuts are not shipped.

### Development and quality gates

CI (`ci.yml`, Node 24) runs `knip`, canonical validation, the database build,
media reconcile and check, the record index, unit tests, the copy catalogue
extract and lint, the production Astro build, the Worker config check, a
`wrangler deploy --dry-run`, and the static-render disposition check.

*Measured 2026-12-20 on merged `master` (`8824b81` + `housekeeping/status-refresh`):*

| Check | Result |
|---|---|
| `npm test` | 339 pass, 0 fail |
| `npm run validate` | 0 errors, 40 coverage warnings |
| `npm run lint` | 0 errors, 49 warnings |
| `npm run copy:lint` | 0 hits (0 new Tier A, 0 baselined) |
| `npm run check:media` | passed: 465 records, 324 cached, 141 fallback-only |
| `npm run check:overdue` | no overdue fixtures |

Two local notes. `npm test` needs `npm run emdash:index` first, as CI does,
or `tests/editorial.test.ts` fails on a missing generated file. And the full
production build was not re-run for this update; CI passed on #85, the
latest change.

The dev-only OpenGraph lab at `/dev/og-lab` still exists. It is exploration,
not a shipped social-card redesign.

---

## Evidence on hand

Re-read 2026-12-20 across Google Search Console, Umami, and Cloudflare (read-only).

| Source | Read | Finding |
|---|---|---|
| Umami, 30d & 90d | 2026-12-20 | **30d:** 983 visitors, 1.52k visits, 1.64k views (87% bounce, 23s); 55% China/Seychelles/Singapore bot-like cluster. Direct 91%, organic search 8% (76: google 53, bing 15, duckduckgo 6), utdforum 5, chatgpt 2. **90d:** 3.68k visitors, 5.28k visits, 5.61k views (56% Seychelles/China/Singapore). `/explore` 18, `/stories` 15 (+1 chapter), `/notebook` 1, `/your-united` 1, `/compare` 0. Events (90d, 1.73k): `record_view` 1.71k (99%), `search_empty` 11, `search_selection` 8, `related_content_click` 1, `story_start` 1, `night_click` 1. |
| Search Console (perf) | 2026-12-20 | **3m (19 Sep – 18 Dec):** 124 clicks, 43.0k impr, 0.3% CTR, pos 10.1. **28d (21 Nov – 18 Dec):** 23 clicks, 16.5k impr, 0.1% CTR, pos 11.6. `/matches?competition=champions-league` still dominates impressions (27,959 / 65% of 3m; 12,232 / 74% of 28d, 0 clicks). Step 2 dirs (3m): `/player/*` 18 clicks / 3.74k impr, `/opponent/*` 8 / 1.3k, `/seasons/*` 7 / 1.76k. |
| Search Console (index) | 2026-12-20 | Indexed pages fell again: 1.97k (Nov 10) → 1.27k (Nov 27) → **893** (Dec 14); **12.5k** not indexed (8,104 `noindex`, 1,523 crawled-not-indexed, 1,491 robots-blocked, 505 discovered-not-indexed, 429 404s). `utdred.com/sitemap.xml` last read 17 Dec (1,475 URLs, Success); legacy `www.utdred.com/sitemap.xml` (7,790 URLs, 10 Jul) is still listed. |
| Cloudflare Worker (30d) | 2026-12-20 | 77.7k invocations (53.7k fetch, 6.71k cron), 0.0% exception/5xx rate. Req duration P99 1.69 s; CPU P50 10 ms / P90 245 ms / P99 524 ms; wall P50 182 ms / P90 1.39 s / P99 3.25 s; startup P50 375 ms (25.19k cold starts). One logged 500 on 2026-12-18 (`GET /index.html`: `record snapshot not installed at look`). |
| Cloudflare Zone & Logs | 2026-12-20 | 447.2k requests (20 Nov – 20 Dec), 79.92% cache hit, 0 5xx. **0 `localhost`-hostname requests** in both Worker Observability (7d) and Zone Analytics (30d). 37.23k 404s (99.70% edge-cached) are automated scanner probes (`/.env*`, `/.git/*`, `/wp-*`, `/client_secret.json`, `/null`), led by Belgium GCP IPs; only a tiny tail (3–5 hits/wk) hits stale `/_astro/*.js.map` or legacy `/_next/*`. |
| Lighthouse on production | 2026-11-27 | All 36 runs scored 97–100, CLS about 0. The homepage, a live route, responds in 0.6–2.1 s against 51–83 ms for prerendered pages. |

Earlier November rows remain in `docs/PERF.md` and the migration plan
(#85, merged 2026-12-09). Full breakdown:
[`docs/SEARCH-AND-ANALYTICS-REPORT-2026-12-20.md`](docs/SEARCH-AND-ANALYTICS-REPORT-2026-12-20.md).

---

## Recent milestones

| Date | Milestone |
|---|---|
| 2026-07-03 | Rediscovery engine shipped across entity pages, homepage, and `/surprise` |
| 2026-07-09–12 | Five Stories chapters completed; Stories index rebuilt as an editorial thread; 90-second film master reached v8 |
| 2026-07-14 | Post-launch Phases 1–9 implemented and released at `utdred.com` |
| 2026-08-23 – 09-23 | Site exported statically and its crawl footprint cut to fit Vercel limits |
| 2026-09-29 | September UX review implemented; Umami measurement integrated |
| 2026-10-07 | Production moved from Vercel to Cloudflare (#77) |
| 2026-11-10 | League results found stalled since 21 September; Wikipedia fallback and overdue-fixture check added, five matches backfilled |
| 2026-11-10 | Every player, opponent and season prerendered as an indexable page (#78); sitemap resubmitted |
| 2026-11-13–14 | Astro + EmDash port merged and production cut over (#79–#81); admin and publish loop proven |
| 2026-11-27 | Next.js removed (#82); *A thread of nights* reads EmDash night blocks (#83, #84); watch week closed (written up in #85) |
| 2026-12-20 | Search record answers, front-door simplification, match-thread links & Fortress evidence, United Notebook (`/notebook`), and Your United (`/your-united`) landed on `master` |

---

## In progress

### Player-media coverage

No change since July. The manifest holds **359 resolved player records and 797
entries in the missing ledger** (*measured 2026-12-09*). **218 of the 359 have
local WebP assets; 141 are fallback-only** because Wikimedia rate-limited the
cache pass. The July audit flagged 14 era mismatches, 15 non-portrait filename
heuristics and 8 duplicate Commons files for human review; none has been
reviewed since.

---

## Open now

In the order the evidence suggests.

1. ~~**Re-read Search Console and Umami, then decide on match pages.**~~ Re-read
   2026-12-20 (see *Evidence on hand*). **Decision: hold Step 3** (all ~6,000
   match pages) in `docs/INDEXABLE-RECORDS-SCOPE.md` — indexed pages fell again
   (1.97k → 1.27k → 893), 1,523 are crawled-not-indexed, and 28-day clicks are
   23 total. Clean up the legacy `www.utdred.com/sitemap.xml` entry, 429 404s,
   and robots-blocked `/matches?competition=champions-league` first.
2. **Pre-launch fixes for a wider community launch.** The maintainer sequenced
   these after the migration: rewrite the remaining machine-sounding copy in a
   human voice, and harden search against accents, nicknames and misspellings.
   Search aliases exist; neither item has been re-tested against the original
   RedCafe feedback. Evidence base: `docs/audience-evidence-base.md`.
3. **Collect the Phase 9 validation evidence.** Ask representative fans to use
   the production night-to-thread loop without prompting and record what they
   do. Smoke checks do not validate the product sequence.
4. ~~**Explain the Cloudflare asset anomalies.**~~ Explained 2026-12-20:
   `localhost`-hostname requests are now **0** in both Worker Observability
   (7d) and Zone Analytics (30d). The 404 volume (37.23k in 30d, 99.70%
   edge-cached) is automated vulnerability/secret scanner traffic, not broken
   site assets.
5. **Decide whether the live-route response time matters.** The homepage takes
   about a second to respond where prerendered pages take under 100 ms.
6. **Retry and review player-media caching**, as above.
7. ~~**Reconcile `BACKLOG.md` with the media model.**~~ Done 2026-12-20:
   `BACKLOG.md` now matches the `records[]` (359 resolved, 141 fallback-only) +
   `missing[]` (797 entries) ledger.
8. **Decide on the OG lab and on film derivatives.** Both are unchanged since
   July and neither has a target.
9. **Prune stale pull requests and branches.** Five Cursor PRs from June and
   July (#33, #49, #51, #59, #67) predate the Astro move, and 45 remote
   branches remain.

### Minor known backlog

- Strict player-media coverage is not part of CI.
- One logged Worker 500 on 2026-12-18 (`GET /index.html` threw `Error: record snapshot not installed at look` in `dbReplay`): root cause was `src/middleware.ts` matching `live[pathname]` after stripping only a trailing `/`, so `/index.html` bypassed `ensureReplay()`. Fixed in `src/middleware.ts` by stripping `/index.html` as well.
- Pre-war own-goal scorers without identities still render as `Unknown`.
- The home defeat to Bournemouth (0–3, 25 October 2026) has a lineup but no
  goal events (*measured 2026-12-09*).
- The record-guard GitHub token expires on 14 November 2027.
- Opponent monograms, compact pitch surnames, and surviving three-letter club
  codes are intentional product choices, not defects.

---

## Closed decisions

| Item | Decision |
|---|---|
| Framework and CMS | Astro + EmDash, for the CMS and not for performance (ADR 0006, superseding ADR 0005's conclusion). |
| Publishing model | One editor, no review queue. Four live routes; the rest prerendered; every publish snapshots to git and deploys. |
| Story bodies in the CMS | Stopped at *A thread of nights*. The other four stay in code. |
| Deploy ownership | GitHub Actions only. Cloudflare Workers Builds stays disabled. |
| Expanded questions catalogue | No volume target. Keep the four promoted myths until a new lens passes the publication gate; archived slugs may remain routable and `noindex`. |
| `/explore` restructure | Implemented 2026-07-14. The promoted doorway contains Questions and curated Comparisons only. |
| Freshness/history-digest surface | Removed as outside the product purpose. |
| Broad chart consolidation | Parked until a concrete user-visible problem or broader chart pass justifies it. |
| Compare custom picker | Removed 2026-07-14. Valid incoming arbitrary comparison URLs remain readable and unlisted. |
| More Stories chapters | No active chapter roadmap. Another chapter must earn a distinct evidence-backed beat sheet. |
| Homepage opening order | Keep the silent, one-pass 20-second Best/Ronaldo excerpt before the served night. Do not restore sound, looping, or the 90-second embed. |

---

## Documentation health

Code, tests, workflows and current manifests were treated as authoritative.
These documents contain stale framing:

- `docs/PIPELINE.md` still has Vercel retention and preview sections.
- `docs/PERF.md` now leads with the production Astro measurements; the
  sections below them are pre-migration Next and Vercel history.
- `docs/POST-LAUNCH-IMPLEMENTATION-PLAN.md` describes Vercel deployments and a
  293-test suite; its phases are done apart from fan validation.
- `docs/README.md` says the migration plan is the authority “until the
  ARCHITECTURE.md rewrite lands”. `ARCHITECTURE.md` now describes the Worker.
- `docs/JOURNEY.md` §8 and `docs/SIZZLE-REEL-SCOPE.md` keep old “next move”
  sections that should not be read as current status.

## References

| Document | Role |
|---|---|
| `PRODUCT.md` | Product definition and promise |
| `CONTEXT.md` | Audience, soul + foundation, lens-not-loom, and surface verdicts |
| `docs/ARCHITECTURE.md` | The Worker, rendering strategy and schema changes |
| `docs/EMDASH-MIGRATION-PLAN.md` | Migration record, cutover runbook and watch-week result |
| `docs/PIPELINE.md` | Update and deploy pipeline |
| `docs/INDEXABLE-RECORDS-SCOPE.md` | What is prerendered and indexable, and the step 3 gate |
| `docs/PERF.md` | Performance budgets and measurements |
| `docs/audience-evidence-base.md` | Audience and competitor research for the wider launch |
| `docs/POST-LAUNCH-IMPLEMENTATION-PLAN.md` | Post-launch phases and the open validation gate |
| `BACKLOG.md` | Small bugs and intentional non-fixes; media entries need reconciliation |
| `docs/DATA-MODEL.md` | Canonical data and SQLite model |
| `docs/SOURCE-AUDIT.md` | Provenance and coverage limits |
| `docs/JOURNEY.md` | Stories design and implementation record |
| `video/README.md` | Film composition and render contract |
| `docs/OG-DESIGN-LAB.md` | Dev-only OG exploration handoff |
