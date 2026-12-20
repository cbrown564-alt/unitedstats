import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ baseURL: process.env.BASE_URL || "http://localhost:8787", viewport: { width, height: 850 } });
    for (const [query, answer, href] of [
      ["did United ever beat Barcelona", /Yes\. Record against/, "opponent=barcelona"],
      ["record away at Liverpool", /Record away at Liverpool/, "opponent=liverpool&venue=A"],
      ["biggest win in the 90s", /9–0 v Ipswich/, "/match/1995-03-04-ipswich-town-h"],
    ]) {
      await page.goto("/");
      await page.locator('input[role="combobox"]:visible').first().fill(query);
      await page.getByText(answer).first().waitFor();
      await page.goto("/search?q=" + encodeURIComponent(query));
      const link = page.getByRole("link").filter({ hasText: answer }).first();
      await link.waitFor();
      assert.ok((await link.getAttribute("href")).includes(href), query);
      await link.click();
      await page.waitForURL(url => url.href.includes(href));
    }
    await page.close();
  }
} finally {
  await browser.close();
}
