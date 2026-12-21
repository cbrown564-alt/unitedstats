/** Exercise the production HTML and assets without talking to a deployed Worker.
 * Usage after npm run build: node scripts/check-archive-browser.mjs
 */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve, extname, sep } from "node:path";
import { chromium } from "playwright";

const chrome = process.env.CHROME_PATH || "/usr/bin/google-chrome";
const browser = await chromium.launch(existsSync(chrome) ? { executablePath: chrome } : {});
const root = resolve("out");
const origin = "https://archive.test";
const mime = { ".js":"text/javascript", ".css":"text/css", ".json":"application/json", ".html":"text/html" };

async function checkPaper(page) {
  for (const area of [".masthead", ".site-footer"]) {
    const logo = page.locator(area + ' .wordmark img[alt="Red Thread"]');
    await logo.waitFor();
    assert.ok(await logo.evaluate(img => img.naturalWidth > 0), page.url());
  }
  await page.evaluate(() => document.fonts.ready);
  const title = page.locator("h1:visible").first();
  assert.match(await title.evaluate(el => getComputedStyle(el).fontFamily), /Red Thread/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), page.url());
}

async function checkTypography(page, width) {
  await checkPaper(page);
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter(face => face.status === "loaded").map(face => face.family);
  });
  for (const family of ["Red Thread Display", "Red Thread Small", "Red Thread Text"]) {
    assert.ok(fonts.includes(family), family + " on " + page.url());
  }
  assert.match(await page.locator("time").first().evaluate(el => getComputedStyle(el).fontFamily), /IBM Plex Mono/);
  assert.equal(await page.locator('link[rel="preload"][as="font"]').count(), 1);
  if (width !== 390) return;

  await page.setViewportSize({ width: 320, height: 850 });
  const spacing = await page.addStyleTag({ content: `
    * { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important }
    p { margin-bottom: 2em !important }
  ` });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.ok(await page.locator(".paper-search").evaluate(el => el.getBoundingClientRect().right <= innerWidth));
  const tabs = page.getByRole("tablist").first().getByRole("tab");
  if (await tabs.count()) {
    await tabs.first().focus();
    for (const [key, index] of [["ArrowRight", 1], ["End", -1], ["ArrowLeft", -2], ["Home", 0]]) {
      await page.keyboard.press(key);
      const target = tabs.nth(index);
      await target.and(page.locator(':focus[aria-selected="true"]')).waitFor();
      await page.waitForFunction(el => {
        const rect = el.getBoundingClientRect();
        return rect.left >= -1 && rect.right <= innerWidth + 1;
      }, await target.elementHandle());
    }
  }
  await spacing.evaluate(el => el.remove());
  await page.setViewportSize({ width, height: 850 });
  await page.evaluate(() => window.scrollTo(0, 0));
}

try {
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ baseURL:origin, viewport:{width,height:850}, reducedMotion:"reduce" });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      const path = url.pathname === "/" ? "/live-snapshot/home" : url.pathname;
      const base = resolve(root, "." + path);
      if (!base.startsWith(root + sep)) return route.abort();
      const file = [base + ".html",base + ".json",base].find(name => existsSync(name));
      if (!file) return route.fulfill({status:404,body:"Unavailable"});
      return route.fulfill({path:file,contentType:mime[extname(file)] ?? (path.startsWith("/api/") ? "application/json" : undefined)});
    });

    await page.goto("/");
    await checkTypography(page, width);
    const lead = page.locator(".front-lead h1 a");
    await lead.waitFor();
    assert.equal(await lead.getAttribute("href"), "/match/1968-05-29-benfica-n");
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
    await lead.click();
    await page.waitForURL("**/match/1968-05-29-benfica-n");
    await checkTypography(page, width);
    await page.getByText("View formation", { exact: true }).first().click();
    const formation = page.locator(".team-diagram").first();
    await formation.waitFor();
    assert.equal(await formation.locator(".team-shirt").count(), 11);
    await page.goto("/player/george-best");
    await checkTypography(page, width);
    await page.goto("/");
    // The archive requests its catalogue after hydration, when the masthead is interactive.
    const [catalog] = await Promise.all([
      page.waitForResponse("**/data/matches-catalog.*.json"),
      page.locator(".front-registers a[href='/matches']").first().click(),
    ]);
    assert.ok(catalog.ok());
    await page.locator(".fb-sheet").waitFor();
    await checkPaper(page);
    await page.locator(".paper-search").click();
    const box = page.getByRole("dialog").getByRole("combobox");
    for (const [query, expected] of [
      ["did United ever beat Barcelona",/Yes\. Record against FC Barcelona/],
      ["record away at Liverpool",/Record away at Liverpool/],
      ["biggest win in the 90s",/9–0 v Ipswich/],
    ]) {
      await box.fill(query);
      await page.getByRole("option").filter({hasText:expected}).first().waitFor();
    }
    await page.goto("/search?q=record+away+at+Liverpool");
    await page.locator('a[href*="opponent=liverpool"][href*="venue=A"]').first().waitFor();
    await page.goto("/data");
    if (width === 390) await page.setViewportSize({ width: 320, height: 850 });
    await checkPaper(page);
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/live-snapshot/stories");
    await checkPaper(page);
    const story = page.locator(".paper-story h2").first();
    assert.equal(await story.evaluate(el => getComputedStyle(el).fontStyle), "italic");
    for (const path of ["/players", "/managers", "/seasons"]) {
      await page.goto(path);
      await checkPaper(page);
      assert.match(await page.locator(".register-story p").first().evaluate(el => getComputedStyle(el).fontFamily), /Red Thread Text/);
      await page.locator(".wordmark").first().click({ trial: true });
      const links = page.locator('.register-table th[scope="row"] a');
      await links.first().click({ trial: true });
      await links.last().click({ trial: true });
      // Chromium confines the old overlay to the row, but WebKit can cover the page.
      assert.equal(await links.first().evaluate(link => getComputedStyle(link, "::after").position), "static", path);
    }
    await page.goto("/questions/fortress");
    await checkPaper(page);
    const ledger = page.locator("#verified-leads");
    await ledger.locator("summary").first().click();
    await ledger.getByRole("link").first().waitFor();
    const count = Number((await ledger.locator("h3").innerText()).split(" ")[0].replaceAll(",",""));
    assert.equal(await ledger.locator("a").count(),count);
    await page.goto("/match/2009-09-20-manchester-city-h");
    await checkPaper(page);
    const follow = page.locator('section[aria-label="Continue through United history"]');
    assert.equal(await follow.locator("a").count(),3);
    await follow.locator('a[href*="scorer=michael-owen"]').waitFor();
    await page.goto("/notebook");
    assert.equal(await page.locator("article section[id]").count(),10);
    const equaliser = page.locator("#equaliser");
    await equaliser.locator("summary").click();
    await equaliser.locator('ol a[href*="1999-05-26-bayern-munich-n"]').first().waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
    await page.goto("/your-united#since=1999-00");
    await page.getByText(/Your record begins/).waitFor();
    const firstSeason=page.getByLabel("Your first season");
    const compare=page.getByLabel("Compare with");
    await firstSeason.selectOption({label:"1998-99"});
    await page.waitForURL("**/your-united#since=1998-99");
    await compare.selectOption({label:"2007-08"});
    await page.getByText(/games in common/).waitFor();
    const shared = page.url();
    assert.ok(shared.endsWith("#since=1998-99&compare=2007-08"));
    await page.reload();
    await page.getByText(/games in common/).waitFor();
    assert.equal(await page.locator("article article").count(),2);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
    await page.getByRole("button",{name:"Forget my season"}).click();
    await page.getByText(/games in common/).waitFor({state:"hidden"});
    await page.goto("/your-united");
    assert.equal(await firstSeason.inputValue(),"");
    await page.goto(shared);
    await page.getByText(/games in common/).waitFor();
    assert.deepEqual(errors,[]);
    console.log("Archive journeys passed at " + width + "px");
    await page.close();
  }
} finally {
  await browser.close();
}
