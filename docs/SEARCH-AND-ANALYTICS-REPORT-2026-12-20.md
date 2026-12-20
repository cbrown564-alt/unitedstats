# Search Console & Umami Report — 2026-12-20

Dated evidence record for Red Thread (`https://utdred.com`), captured read-only on
**20 December 2026** from Google Search Console (`sc-domain:utdred.com`) and
Umami Analytics (`cloud.umami.is`), with supporting context from the
Cloudflare read of the same day. No dashboard settings, sitemaps, or
deployments were changed during collection.

This report updates the November reads in [`STATUS.md`](../STATUS.md) and
informs the Step 3 indexing gate in
[`INDEXABLE-RECORDS-SCOPE.md`](INDEXABLE-RECORDS-SCOPE.md).

---

## Executive summary

1. **Search indexing is still falling.** Indexed pages dropped from **1.97k**
   (10 Nov) → **1.27k** (27 Nov) → **893** (14 Dec), while **12.5k** remain not
   indexed.
2. **Search clicks are low and concentrated outside editorial pages.** Last 3
   months: **124 clicks / 43.0k impressions** (0.3% CTR, avg pos 10.1). Last 28
   days: **23 clicks / 16.5k impressions** (0.1% CTR, avg pos 11.6).
3. **One robots-disallowed URL dominates impressions.**
   `/matches?competition=champions-league` accounts for **65.0%** of 3-month
   impressions (27,959; 3 clicks) and **74.1%** of 28-day impressions (12,232;
   0 clicks).
4. **Umami traffic is mostly bot/scraper traffic.** Over half of attributed
   visitors come from China, Seychelles, and Singapore (55% in 30d; 56% in 90d).
   Real search referrals are modest (76 organic search visits in 30d), and
   editorial/discovery routes remain barely visited (`/stories` 15 visitors in
   90d, `/notebook` 1, `/your-united` 1, `/compare` 0).
5. **Step 3 indexing decision: hold.** Do **not** expand indexing to all ~6,000
   match pages yet. Step 2 (players, opponents, seasons) has not moved search
   entries upward; clean up crawl/canonical noise first (legacy `www` sitemap,
   429 404s, robots-blocked query URLs).

---

## 1. Google Search Console (`sc-domain:utdred.com`)

### 1.1 Performance overview

| Window | Dates | Clicks | Impressions | Avg CTR | Avg position |
|---|---|---:|---:|---:|---:|
| Last 3 months | 19 Sep – 18 Dec 2026 (91 days) | **124** | **43,008** (43k) | **0.3%** | **10.1** |
| Last 28 days | 21 Nov – 18 Dec 2026 | **23** | **16,515** (16.5k) | **0.1%** | **11.6** |

*Last update: ~5.5–6 hours before read on 2026-12-20.*

For comparison with the earlier baseline recorded in `STATUS.md`: the 10 Nov
read reported 224 clicks over the preceding ~3 months. The rolling 3-month
window ending 18 Dec is lower at 124 clicks, with the most recent 28 days at
23 clicks.

### 1.2 Queries

**Top queries by clicks (3 months):**

| Query | Clicks | Impressions | CTR | Position |
|---|---:|---:|---:|---:|
| `manchester united f.c. games` | 3 | 289 | 1.0% | 9.4 |
| `manchester united transfer history` | 1 | 34 | 2.9% | 22.8 |
| `man utd players` | 1 | 21 | 4.8% | 11.7 |

**Top queries by impressions — 3 months (all 0 clicks):**

| Query | Impressions | Position |
|---|---:|---:|
| `man utd game` | 5,278 | 3.8 |
| `man united game` | 3,761 | 3.3 |
| `manchester united game` | 3,622 | 5.4 |
| `manchester united game today` | 2,769 | 5.6 |
| `man utd` | 2,368 | 3.7 |
| `man utd vs` | 1,321 | 5.8 |
| `man united vs` | 1,007 | 5.7 |
| `man united` | 881 | 2.8 |
| `manchester united` | 742 | 3.9 |

**Top queries by impressions — 28 days (all top 10 had 0 clicks):**
`man utd` (1,917, pos 3.9), `man united game` (1,217, pos 4.0),
`man utd game` (1,104, pos 4.2), `manchester united game` (1,103, pos 5.0),
`man united` (761, pos 2.8), `manchester united game today` (650, pos 4.7),
`manchester united` (588, pos 3.8), `man utd vs` (536, pos 5.0),
`man united vs` (224, pos 6.8), `champions league games` (191, pos 8.1).

**Interpretation:** Generic live-match queries (`man utd game`, `man united`)
generate high-position impressions but zero clicks — Google shows live score
cards and official club surfaces ahead of an archive site. The site only wins
clicks on specific historical/record intents (transfers, players, named
managers, specific matches).

### 1.3 Pages

**Top pages by clicks — 3 months:**

| Page | Clicks | Impressions | CTR | Position |
|---|---:|---:|---:|---:|
| `/transfers` | 9 | 1,886 | 0.5% | 10.6 |
| `/matches?competition=champions-league` | 3 | 27,959 | 0.0% | 8.8 |
| `/player/duncan-edwards` | 3 | 46 | 6.5% | 7.8 |
| `/match/1986-12-07-tottenham-hotspur-h` | 3 | 14 | 21.4% | 7.0 |
| `/match/1970-01-31-derby-county-h` | 3 | 3 | 100.0% | 6.7 |
| `/seasons/2007-08` | 2 | 190 | 1.1% | 10.1 |
| `/manager/ralf-rangnick` | 2 | 117 | 1.7% | 8.3 |
| `/manager/dave-sexton` | 2 | 32 | 6.3% | 5.9 |
| `/match/1966-02-15-rotherham-united-a` | 2 | 9 | 22.2% | 10.9 |
| `/match/2007-09-23-chelsea-h` | 2 | 9 | 22.2% | 15.4 |

*Note: Search Console Overview also flagged `/transfers` impressions down 53%.*

**Top pages by impressions — 3 months:**

| Page | Impressions | Clicks | Position |
|---|---:|---:|---:|
| `/matches?competition=champions-league` | 27,959 | 3 | 8.8 |
| `/transfers` | 1,886 | 9 | 10.6 |
| `/managers` | 1,152 | 0 | 29.8 |
| `/players` | 437 | 1 | 16.8 |
| `/manager/ruud-van-nistelrooy` | 375 | 1 | 9.7 |
| `/seasons/2024-25` | 286 | 1 | 9.7 |
| `/opponent/manchester-city` | 249 | 0 | 11.6 |
| `/player/antonio-valencia` | 200 | 1 | 8.7 |
| `/seasons/2007-08` | 190 | 2 | 10.1 |
| `/manager/michael-carrick` | 183 | 0 | 10.5 |

**Top pages — 28 days:**
- By clicks: `/transfers` (7 clicks, 1,406 impr),
  `/match/1937-02-13-brentford-h` (1, 62),
  `/opponent/newcastle-united` (1, 24),
  `/manager/ralf-rangnick` (1, 15),
  `/manager/dave-sexton` (1, 13),
  `/manager/louis-van-gaal` (1, 11),
  `/manager/matt-busby` (1, 8),
  `/player/nikola-jovanovic` (1, 7),
  `/match/1966-02-15-rotherham-united-a` (1, 6),
  `/explore` (1, 4).
- By impressions: `/matches?competition=champions-league` (12,232 impr, 0 clicks,
  pos 11.1), `/transfers` (1,406, 7), `/managers` (188, 0), `/players` (187, 0),
  `/seasons/2024-25` (114, 0), `/match/2003-09-21-arsenal-h` (108, 0),
  `/match/2003-10-04-birmingham-city-h` (102, 0), `/player/mason-mount` (100, 0).

### 1.4 Step 2 entity directory performance (3 months)

| Directory | Pages with data | Clicks | Impressions | CTR | Avg pos | Top pages |
|---|---:|---:|---:|---:|---:|---|
| `/player/*` | 349 | **18** | **3,738** (3.74k) | 0.5% | 12.1 | `duncan-edwards` (3/46), `antonio-valencia` (1/200), `david-de-gea` (1/49), `ryan-giggs` (1/48); `mason-mount` (0/148), `paul-scholes` (0/110) |
| `/opponent/*` | 89 | **8** | **1.3k** | 0.6% | 12.1 | `djurgardens-if-fotboll` (2/8), `plymouth-argyle` (1/105), `newcastle-united` (1/24), `stockport-county` (1/24), `waterford-united` (1/17), `barcelona` (1/15), `crewe-alexandra` (1/12); `manchester-city` (0/249) |
| `/seasons/*` | 83 | **7** | **1.76k** | 0.4% | 9.9 | `2007-08` (2/190), `2024-25` (1/286), `2009-10` (1/58), `1986-87` (1/45), `1995-96` (1/31), `1968-69` (1/5); `2022-23` (0/170) |

All three directories together produced **33 clicks** across 3 months — far
short of justifying a 6,000-URL match-page expansion while overall indexing is
still contracting.

### 1.5 Indexing & coverage

*Last update: 14 Dec 2026 (chart range: 21 Sep – 14 Dec 2026).*

- **Indexed:** **893** (down from 1,970 on 10 Nov and 1,270 on 27 Nov)
- **Not indexed:** **12.5k** (12,490 summed across 10 active reasons)
- **Indexed, though blocked by robots.txt:** **24**

| Reason | Source | Pages |
|---|---|---:|
| Excluded by `noindex` tag | Website | 8,104 |
| Crawled – currently not indexed | Google systems | 1,523 |
| Blocked by `robots.txt` | Website | 1,491 |
| Discovered – currently not indexed | Google systems | 505 |
| Not found (404) | Website | 429 |
| Alternative page with proper canonical tag | Website | 175 |
| Blocked due to other 4xx issue | Website | 126 |
| Duplicate without user-selected canonical | Website | 77 |
| Page with redirect | Website | 55 |
| Duplicate, Google chose different canonical than user | Google systems | 5 |
| Soft 404 | Website | 0 |

### 1.6 Sitemaps

| Sitemap | Submitted | Last read | Status | Discovered URLs |
|---|---|---|---|---:|
| `https://utdred.com/sitemap.xml` | 10 Nov 2026 | 17 Dec 2026 | Success | 1,475 |
| `https://www.utdred.com/sitemap.xml` | 8 Jul 2026 | 10 Jul 2026 | Success | 7,790 |

The stale `www.utdred.com` sitemap (7,790 URLs, from before the footprint
reduction and Cloudflare migration) is still listed in Search Console and
should be removed.

---

## 2. Umami Analytics (`Red Thread` — `utdred.com`)

*Read on 2026-12-20 using the 30-day and 90-day presets. (Last 24h on open
showed 30 visitors, 33 visits, 39 views, 88% bounce, 44s duration, 50% China.)*

### 2.1 Traffic summary

| Preset | Visitors | Visits | Views | Bounce rate | Avg visit duration |
|---|---:|---:|---:|---:|---:|
| Last 30 days | **983** | **1.52k** | **1.64k** | **87%** | **23s** |
| Last 90 days | **3.68k** | **5.28k** | **5.61k** | **84%** | **16s** |

### 2.2 Countries (bot-like cluster)

- **Last 30 days (top 10):** China **176 (26%)**, Seychelles **156 (23%)**,
  United States **96 (14%)**, United Kingdom **58 (9%)**, Singapore **42 (6%)**,
  Brazil **38 (6%)**, Bangladesh **33 (5%)**, Pakistan **29 (4%)**, India
  **26 (4%)**, Argentina **25 (4%)**.
  *(China + Seychelles + Singapore = **55%** of attributed 30d visitors.)*
- **Last 90 days (top 10):** Seychelles **938 (37%)**, China **365 (14%)**,
  United States **240 (9%)**, Bangladesh **172 (7%)**, United Kingdom
  **165 (7%)**, Pakistan **155 (6%)**, India **139 (5%)**, Argentina
  **126 (5%)**, Singapore **115 (5%)**, Brazil **113 (4%)**.
  *(Seychelles + China + Singapore = **56%** of attributed 90d visitors.)*

Because of this cluster, raw Umami visitor counts overstate human readership
substantially. UK + US combined account for ~23% of attributed 30d visitors
(~154 visitors) and ~16% of 90d visitors (~405 visitors).

### 2.3 Channels & referrers

| Channel | 30 days | 90 days |
|---|---|---|
| Direct | 91% (894) | 94% (3.46k) |
| Organic search | 8% (76) | 5% (198) |
| Referral | 1% (11) | 1% (24) |
| LLM | 0% (2) | 0% (2) |

- **Top referrers (30d):** `google.com` 53 (62%), `bing.com` 15 (17%),
  `duckduckgo.com` 6 (7%), `utdforum.com` 5 (6%), `chatgpt.com` 2 (2%), plus 1
  each from `facesaerch.com`, `boardreader.com`,
  `teams.public.onecdn.static.microsoft`, `scriblihelp.com`, `metascroll.com`.
- **Top referrers (90d):** `google.com` 123 (58%), `bing.com` 45 (21%),
  `duckduckgo.com` 24 (11%), `utdforum.com` 9 (4%), `ecosia.org` 4 (2%),
  `uk.search.yahoo.com` 3 (1%), `chatgpt.com` 2 (1%), `stinkyteddy.com` 1,
  `metascroll.com` 1, `cn.bing.com` 1.

### 2.4 Top pages & feature reach

**Top paths — 30 days (visitors):**
`/record` 288 (43%), `/matches` 170 (25%), `/` 132 (20%), `/transfers` 28 (4%),
`/seasons/2025-26` 13 (2%), `/players` 9 (1%), `/seasons` 9 (1%),
`/player/cristiano-ronaldo` 8 (1%), `/seasons/2007-08` 8 (1%),
`/manager/jose-mourinho` 7 (1%).

**Top paths — 90 days (447 total path records; visitors / visits / views):**
- `/record`: 894 / 2,298 / 2,387
- `/matches`: 799 / 803 / 823
- `/`: 210 / 210 / 218
- `/transfers`: 66 / 68 / 76
- `/players`: 56 / 57 / 67
- `/seasons/2025-26`: 48 / 48 / 49
- `/seasons`: 28 / 28 / 35
- `/manager/michael-carrick`: 25 / 30 / 30
- `/managers`: 22 / 24 / 24

**Discovery & editorial routes — 90 days (visitors / visits / views):**

| Path | Visitors | Visits | Views |
|---|---:|---:|---:|
| `/explore` | 18 | 18 | 19 |
| `/stories` | 15 | 15 | 16 |
| `/stories/fergie-time` | 1 | 1 | 1 |
| `/notebook` | 1 | 1 | 1 |
| `/your-united` | 1 | 1 | 1 |
| `/compare` | 0 | 0 | 0 |

*(Note: `/notebook` and `/your-united` only landed on `master` on 2026-12-20.)*

**Entity highlights — 90 days:**
- `/seasons/*` (127 records): `2025-26` (48/48/49), `2007-08` (16/16/16),
  `2026-27` (14/14/14), `2024-25` (14/14/14).
- `/player/*` (208 records): `wayne-rooney` (16/16/20),
  `cristiano-ronaldo` (15/17/17), `bobby-charlton` (11/11/11),
  `george-best` (9/9/9), `nemanja-vidic` (8/8/8), `ryan-giggs` (7/7/7),
  `nani` (7/7/8), `andy-cole` (7/7/7).
- `/match/*`: `2009-05-10-manchester-city-h` (4/9/10),
  `1999-05-16-tottenham-hotspur-h` (4/4/4),
  `1999-05-26-bayern-munich-n` (3/3/7),
  `2000-12-02-tottenham-hotspur-h` (3/3/3),
  `2001-05-19-tottenham-hotspur-a` (3/3/3).

### 2.5 Events (last 90 days)

**Overview → Events:** 890 visitors, 1.64k visits, **1.73k events** across **6
unique event names**:

| Event | Count | Share |
|---|---:|---:|
| `record_view` | 1.71k | 99% |
| `search_empty` | 11 | 1% |
| `search_selection` | 8 | <1% |
| `related_content_click` | 1 | <1% |
| `story_start` | 1 | <1% |
| `night_click` | 1 | <1% |

No `supporter_summary` or `share` events were recorded. (`Metrics → Event`
showed “No data available” for both 30d and 90d.)

---

## 3. Supporting Cloudflare context (same-day read)

- **Zone (`utdred.com`, 30d: 20 Nov – 20 Dec):** 447.2k requests, 4.94 GB,
  79.92% cache hit rate, **0 5xx**. Confirms heavy non-human traffic
  (`Epochal-Search/1.0`, `Lightpanda/1.0`, `meta-externalagent/1.1`,
  `SERankingBacklinksBot/1.0`, `PetalBot`, `Bytespider`, `ClaudeBot/1.0`,
  `bingbot/2.0`, `Baiduspider/2.0`).
- **404s (30d):** 37.23k (99.70% edge-cached) — overwhelmingly automated
  vulnerability/secret scanner probes (`/.env*`, `/.git/*`, `/wp-*`,
  `/client_secret.json`, `/null`), led by Belgium GCP IPs (16.98k). Only a tiny
  tail (3–5 hits/wk) hits stale `/_astro/*.js.map` or legacy `/_next/*`.
- **`localhost` anomaly:** **0 requests** in both Worker Observability (7d) and
  Zone Analytics (30d); the cutover-era anomaly has cleared.
- **Worker (30d):** 77.7k invocations (53.7k fetch, 6.71k cron), 0.0% exception
  and 5xx rate. Req duration P99 **1.69 s**; CPU P50 **10 ms** / P90 **245 ms**
  / P99 **524 ms**; wall P50 **182 ms** / P90 **1.39 s** / P99 **3.25 s**;
  startup P50 **375 ms** (25.19k cold starts).
- **One real error logged:** `2026-12-18 21:18:43 UTC`, `GET /index.html` threw
  `Error: record snapshot not installed at look` (`chunks/dbReplay_*.mjs`).

---

## 4. Recommended next actions

1. **Hold Step 3 match-page indexing** until indexed count stabilizes and
   step 2 directories show sustained click growth.
2. **Remove the stale `https://www.utdred.com/sitemap.xml` entry** in Search
   Console (7,790 URLs, last read 10 Jul 2026).
3. **Inspect the 429 404s and 1,523 crawled-not-indexed URLs** in Search
   Console to see whether stale paths or thin/duplicate pages are dragging down
   index coverage.
4. **Filter/segment bot traffic when judging Umami** — focus on UK/US/EU and
   organic search / referral cohorts rather than headline visitor counts.
5. **Fix the one-off `GET /index.html` snapshot error** (`record snapshot not
   installed at look`). Root cause: `src/middleware.ts` only stripped trailing
   `/` before looking up `LIVE_ROUTES`, letting `/index.html` bypass
   `ensureReplay()`. Fixed in `src/middleware.ts` on 2026-12-20.
6. **Run Phase 9 representative-fan validation** — analytics confirm the
   night-to-thread and story loops are still nearly unseen organically (1
   `story_start`, 1 `night_click`, 1 `related_content_click` in 90 days).
