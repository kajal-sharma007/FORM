import { expect, test } from "@playwright/test";

const sizes = [[1920,1080],[1440,900],[1280,800],[1024,768],[768,1024],[430,932],[390,844],[360,800]] as const;

for (const [width,height] of sizes) {
  test(`layout at ${width} × ${height}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const measures = await page.evaluate(() => ({
      viewport: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      hero: document.querySelector("h1")!.getBoundingClientRect().toJSON(),
      plan: document.querySelector(".drawing-sheet")!.getBoundingClientRect().toJSON(),
    }));
    expect(measures.scrollWidth).toBe(measures.viewport);
    expect(measures.hero.width).toBeGreaterThan(230);
    expect(measures.plan.width).toBeGreaterThan(230);
    await page.screenshot({ path: testInfo.outputPath("hero.png"), caret: "initial" });
  });
}
