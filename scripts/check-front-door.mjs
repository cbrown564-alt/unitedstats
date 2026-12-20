import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320, 390, 768, 1366]) {
    const page = await browser.newPage({ baseURL: process.env.BASE_URL || "http://localhost:8787", viewport: { width, height: 850 }, reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto("/");
    const hero = page.locator("#the-spark");
    const match = hero.locator('a[data-analytics-event="night_click"]');
    await match.waitFor();
    assert.ok((await match.boundingBox()).y < 300);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const controls = page.getByRole("navigation", {name:"Explore United history"});
    await controls.getByText("Find a match").waitFor();
    await page.screenshot({path:"front-door-" + width + ".png"});
    for (const era of ["before-1990", "since-1990"]) {
      await hero.getByLabel("Choose your era").selectOption(era);
      const previous = await match.getAttribute("href");
      await hero.getByRole("button", {name:"Show another night"}).click();
      await page.waitForFunction(url => document.querySelector("#the-spark a").getAttribute("href") !== url, previous);
      assert.equal(Number((await hero.locator("time").getAttribute("datetime")).slice(0,4)) < 1990, era === "before-1990");
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
