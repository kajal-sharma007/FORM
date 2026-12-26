import { expect, test } from "@playwright/test";

test("blueprint stops, mini-map and live study tools share the selected model", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 880 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/?design=ridge");
  const studio = page.locator(".studio");
  await expect(studio).toHaveAttribute("data-study", "ridge");
  await expect(studio).toHaveAttribute("data-scene-status", "ready", { timeout: 55_000 });

  await page.locator(".drawing-sheet").getByRole("link", { name: "Visit the ridge suite" }).click();
  await expect(page).toHaveURL(/design=ridge#interiors$/);
  await expect(page.locator(".journey-stage")).toHaveAttribute("data-camera-progress", "0.7500");

  const mapTrigger = page.getByRole("button", { name: "Floor plan, currently the ridge suite" });
  const map = page.locator("#tour-floor-plan");
  await mapTrigger.click();
  await expect(map.getByRole("link", { name: "Visit the ridge suite" })).toHaveAttribute("aria-current", "location");
  await page.keyboard.press("Escape");
  await expect(map).toBeHidden();
  await expect(mapTrigger).toBeFocused();
  await mapTrigger.click();
  await map.getByRole("link", { name: "Visit the reading gallery" }).click();
  await expect(page).toHaveURL(/design=ridge#studio$/);
  await expect(page.locator(".journey-stage")).toHaveAttribute("data-camera-progress", "0.6100");

  await page.getByRole("navigation", { name: "Studio navigation", exact: true }).getByRole("link", { name: "Explore" }).click();
  await expect(studio).toHaveAttribute("data-exploration", "section-cut");
  const cut = page.getByRole("slider", { name: /Cut height/ });
  await cut.fill("1.25");
  await expect(cut).toHaveAttribute("aria-valuetext", "1.25 metres");
  await expect(page.locator("#section-cut output")).toHaveText("1.25 m");

  await page.getByRole("navigation", { name: "Section Cut navigation" }).getByRole("link", { name: "Material Lab" }).click();
  await expect(studio).toHaveAttribute("data-exploration", "material-lab");
  await page.getByRole("button", { name: "Natural oak" }).click();
  await expect(page.getByRole("button", { name: "Natural oak" })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("navigation", { name: "Material Lab navigation" }).getByRole("link", { name: "Daylight Study" }).click();
  await expect(studio).toHaveAttribute("data-exploration", "daylight-study");
  const time = page.getByRole("slider", { name: /Time of day/ });
  await time.fill("19.25");
  await expect(time).toHaveAttribute("aria-valuetext", "19:15");
  await time.press("ArrowRight");
  await expect(time).toHaveAttribute("aria-valuetext", "19:30");

  await page.getByRole("navigation", { name: "Daylight Study navigation" }).getByRole("link", { name: "Compare Designs" }).click();
  await expect(studio).toHaveAttribute("data-exploration", "compare-designs");
  await page.getByRole("button", { name: "Lantern", exact: true }).click();
  const images = page.locator(".design-compare__image");
  await expect(images).toHaveAttribute("data-comparison", "lantern");
  await expect.poll(() => images.locator("img").evaluateAll((elements) => (
    elements.every((element) => element instanceof HTMLImageElement && element.complete && element.naturalWidth > 0)
  ))).toBe(true);
  const split = page.getByRole("slider", { name: "Compare design split" });
  await split.fill("71");
  await expect(split).toHaveAttribute("aria-valuetext", "71% The Ridge House, 29% The Lantern House");

  await page.getByRole("navigation", { name: "Compare Designs navigation" }).getByRole("link", { name: "Design Details" }).click();
  await expect(studio).toHaveAttribute("data-exploration", "design-details");
  const hearth = page.getByRole("button", { name: "Slate hearth", exact: true });
  await hearth.click();
  await expect(hearth).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "Slate hearth" })).toBeVisible();

  await page.getByRole("navigation", { name: "Design Details navigation" }).getByRole("link", { name: "Start a project" }).click();
  await expect(page).toHaveURL(/design=ridge#contact$/);
  await expect(studio).not.toHaveAttribute("data-exploration");
  await expect(page.locator("canvas")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("mobile reduced-motion mode keeps design comparisons and details accessible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?design=lantern#section-cut");
  await expect(page.getByRole("heading", { name: "Section Cut" })).toBeInViewport();
  await expect(page.getByRole("slider", { name: /Cut height/ })).toBeDisabled();
  await page.getByRole("navigation", { name: "Explore the design" }).getByRole("link", { name: "Compare Designs" }).click();
  await expect(page.getByRole("heading", { name: "Compare Designs" })).toBeInViewport();
  await page.getByRole("slider", { name: "Compare design split" }).press("Home");
  await expect(page.getByRole("slider", { name: "Compare design split" })).toHaveValue("0");
  await page.getByRole("navigation", { name: "Compare Designs navigation" }).getByRole("link", { name: "Design Details" }).click();
  await page.getByRole("button", { name: "Glazed link" }).click();
  await expect(page.getByRole("heading", { name: "Glazed link" })).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
