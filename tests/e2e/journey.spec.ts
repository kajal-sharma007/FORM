import { expect, test } from "@playwright/test";

test("the camera works while furnishings and reflections are still downloading", async ({ page }) => {
  const detailFiles = /\/(?:models\/apartment-room\.glb|environments\/autumn-field\.hdr)$/;
  const { promise, resolve } = Promise.withResolvers<void>();
  await page.route(detailFiles, async (route) => {
    await promise;
    await route.continue();
  });

  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".studio")).toHaveAttribute("data-scene-status", "ready", { timeout: 55_000 });
    await page.getByRole("link", { name: "Enter the walkthrough" }).click();
    const stage = page.locator(".journey-stage");
    await expect.poll(async () => Number(await stage.getAttribute("data-camera-progress"))).toBeCloseTo(0.045, 3);

    const detailResponses = ["/models/apartment-room.glb", "/environments/autumn-field.hdr"].map((path) =>
      page.waitForResponse((response) => new URL(response.url()).pathname === path)
    );
    resolve();
    for (const response of await Promise.all(detailResponses)) expect(response.ok()).toBe(true);
    await expect(page.locator(".studio")).toHaveAttribute("data-scene-status", "ready");
  } finally {
    resolve();
  }
});

test("studio anchors, reverse camera progress, room controls and light presets", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/");
  const studio = page.locator(".studio");
  const stage = page.locator(".journey-stage");
  await expect(studio).toHaveAttribute("data-scene-status","ready", { timeout: 55_000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/From\s+imagination\s+to existence\./);

  const menu = page.getByRole("navigation", { name: "Studio navigation", exact: true });
  await menu.getByRole("link", { name: "Approach" }).click();
  await expect(page).toHaveURL(/#approach$/);
  await expect(stage).toHaveAttribute("data-camera-progress", "0.3000");
  const progress = page.locator(".tour-controls__progress");
  await expect(progress).toHaveCSS("--route-progress", "0.3000");
  await expect(menu.getByRole("link", { name: "Approach" })).toHaveAttribute("aria-current", "location");
  const approach = page.getByRole("heading",{name:"From sketch to space."});
  await expect(approach).toBeVisible();
  await page.getByRole("button", { name: "View room" }).click();
  await expect(approach).toBeHidden();
  await page.getByRole("button", { name: "Show chapter" }).click();
  await expect(approach).toBeVisible();
  await page.getByRole("button",{name:"Close entry door"}).click();
  await expect(page.getByRole("button",{name:"Open entry door"})).toHaveAttribute("aria-pressed","true");
  await page.getByRole("button",{name:"Open entry door"}).click();

  const lighting = page.getByRole("button", { name: /^Lighting presets/ });
  const presets = page.getByRole("menu", { name: "Lighting presets" });
  await lighting.press("ArrowDown");
  await expect(presets.getByRole("menuitemradio", { name: "Golden hour" })).toBeFocused();
  await expect(presets.getByRole("menuitemradio")).toHaveCount(8);
  const [picker, popup, stops] = await Promise.all([
    lighting.boundingBox(),
    presets.boundingBox(),
    page.getByRole("navigation", { name: "Walkthrough stops" }).boundingBox(),
  ]);
  expect(popup!.y + popup!.height).toBeLessThan(Math.min(picker!.y, stops!.y));
  await page.keyboard.press("Home");
  await expect(presets.getByRole("menuitemradio", { name: "Sunrise" })).toBeFocused();
  await page.keyboard.press("End");
  await expect(presets.getByRole("menuitemradio", { name: "Interior glow" })).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(studio).toHaveAttribute("data-light", "night");
  await expect(presets).toBeHidden();
  await expect(lighting).toBeFocused();
  await page.getByRole("link", { name: "Next stop" }).click();
  await expect(stage).toHaveAttribute("data-camera-progress","0.4600");
  await expect(progress).toHaveCSS("--route-progress", "0.4600");
  await page.getByRole("link", { name: "Previous stop" }).click();
  await expect(stage).toHaveAttribute("data-camera-progress","0.3000");

  await page.evaluate(() => scrollTo(0,0));
  await expect(stage).toHaveAttribute("data-camera-progress","0.0000");
  await expect(page.locator("canvas")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("mobile menu, hash navigation and chapter controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".studio")).toHaveAttribute("data-scene-status","ready", { timeout: 55_000 });
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
  const menu = page.getByRole("button", { name: "Open menu" });
  await menu.click();
  await expect(menu.or(page.getByRole("button",{name:"Close menu"}))).toHaveAttribute("aria-expanded","true");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole("navigation", { name: "Mobile studio navigation" }).getByRole("link", { name: "Interiors" }).click();
  await expect(page).toHaveURL(/#interiors$/);
  await expect(page.locator(".journey-stage")).toHaveAttribute("data-camera-progress","0.7500");
  await expect(menu).toHaveAttribute("aria-expanded","false");
  await expect(page.getByRole("heading", {name:"A quieter way to inhabit."})).toBeInViewport();
  const lighting = page.getByRole("button", { name: /^Lighting presets/ });
  const presets = page.getByRole("menu", { name: "Lighting presets" });
  await lighting.click();
  await expect(presets.getByRole("menuitemradio", { name: "Golden hour" })).toHaveAttribute("aria-checked", "true");
  const [box, button] = await Promise.all([presets.boundingBox(), lighting.boundingBox()]);
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  expect(box!.y + box!.height).toBeLessThan(button!.y);
  await page.keyboard.press("Escape");
  await expect(presets).toBeHidden();
  await expect(lighting).toBeFocused();
  await lighting.click();
  await presets.getByRole("menuitemradio", { name: "Blue hour" }).click();
  await expect(page.locator(".studio")).toHaveAttribute("data-light", "blueHour");
  await lighting.click();
  await page.getByRole("button", { name: "View room" }).click();
  await expect(presets).toBeHidden();
  await page.getByRole("button", { name: "Show chapter" }).click();
  await page.getByRole("link", { name: "Next stop" }).click();
  await expect(page).toHaveURL(/#process$/);
  await expect(page.locator(".journey-stage")).toHaveAttribute("data-camera-progress","0.8700");
});

test("reduced-motion presentation retains content and downloads a project brief", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#contact");
  await expect(page.locator(".studio")).toHaveAttribute("data-scene-status","static");
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Let’s bring it/ })).toBeInViewport();
  await page.getByLabel("Name", { exact: true }).fill("Avery Example");
  await page.getByLabel("Email", { exact: true }).fill("avery@example.com");
  await page.getByLabel("Scope").selectOption("Architecture and interiors");
  await page.getByLabel("Project location").fill("Example Bay");
  await page.getByLabel("A few words about your project").fill("A courtyard for a multigenerational home.");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download project brief" }).click();
  expect((await download).suggestedFilename()).toBe("form-project-brief.txt");
  await expect(page.getByRole("status")).toHaveText("Your project brief is ready to share.");
});

test("WebGL failure preserves navigation and readable chapter content", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype,"getContext",{
      value(this: HTMLCanvasElement, type: string, options?: unknown) {
        if (type === "webgl" || type === "webgl2") return null;
        return Reflect.apply(original,this,[type,options]);
      },
    });
  });
  await page.goto("/");
  const menu = page.getByRole("navigation", {name:"Studio navigation",exact:true});
  await menu.getByRole("link",{name:"Studio",exact:true}).click();
  await expect(page).toHaveURL(/#studio$/);
  await expect(page.locator(".studio")).toHaveAttribute("data-scene-status","static");
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.getByRole("heading",{name:"Space for the way we live."})).toBeInViewport();
});
