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
    const hero = page.locator("#the-spark");
    const night = hero.locator("a[data-analytics-event='night_click']");
    await night.waitFor();
    const first = await night.getAttribute("href");
    await hero.getByRole("button",{name:"Show another night"}).click();
    await page.waitForFunction(prev => document.querySelector("#the-spark a").getAttribute("href") !== prev, first);
    await hero.getByLabel("Choose your era").selectOption("before-1990");
    await page.waitForFunction(() => Number(document.querySelector("#the-spark time").dateTime.slice(0,4)) < 1990);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
    const box = page.locator("header input[role=combobox]:visible").last();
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
    await page.goto("/questions/fortress");
    const ledger = page.locator("#verified-leads");
    await ledger.locator("summary").first().click();
    await ledger.getByRole("link").first().waitFor();
    const count = Number((await ledger.locator("h3").innerText()).split(" ")[0].replaceAll(",",""));
    assert.equal(await ledger.locator("a").count(),count);
    await page.goto("/match/2009-09-20-manchester-city-h");
    const follow = page.locator('section[aria-label="Continue through United history"]');
    assert.equal(await follow.locator("a").count(),3);
    await follow.locator('a[href*="scorer=michael-owen"]').waitFor();
    await page.goto("/notebook");
    assert.equal(await page.locator("article section[id]").count(),10);
    const equaliser = page.locator("#equaliser");
    await equaliser.locator("summary").click();
    await equaliser.locator('ol a[href*="1999-05-26-bayern-munich-n"]').first().waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
    assert.deepEqual(errors,[]);
    console.log("Archive journeys passed at " + width + "px");
    await page.close();
  }
} finally {
  await browser.close();
}
