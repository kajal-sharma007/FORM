import { expect, test } from "@playwright/test";

test("the selected drawing controls the rendered model, scroll chapters and shareable link", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors: string[] = [];
  page.on("pageerror",(error) => errors.push(error.message));
  page.on("response",(response) => { if (response.status() >= 400) errors.push(response.url()); });
  await page.goto("/");
  const studio = page.locator(".studio");
  const stage = page.locator(".journey-stage");
  const canvas = page.getByTestId("experience-canvas");
  await expect(studio).toHaveAttribute("data-scene-status","ready", {timeout:55_000});
  const originalCanvas = await canvas.locator("canvas").elementHandle();

  await page.getByRole("button",{name:"The Ridge House",exact:true}).click();
  await expect(page).toHaveURL(/\?design=ridge$/);
  await expect(page.getByRole("img",{name:"The Ridge House ground floor plan"})).toBeVisible();
  await expect(canvas).toHaveAttribute("data-model","/models/ridge-house.glb");
  await expect(studio).toHaveAttribute("data-scene-status","ready", {timeout:55_000});
  expect(await canvas.locator("canvas").evaluate((element, original) => element === original, originalCanvas)).toBe(true);

  await page.getByRole("link",{name:"Enter the walkthrough"}).click();
  await expect(stage).toHaveAttribute("data-camera-progress","0.0450");
  await page.getByRole("link",{name:"Continue to the hearth"}).click();
  await expect(stage).toHaveAttribute("data-camera-progress","0.3000");
  await expect(page.getByRole("heading",{name:"A room under the ridge."})).toBeInViewport();
  await page.getByRole("link",{name:"Previous stop"}).click();
  await expect(stage).toHaveAttribute("data-camera-progress","0.0000");

  await page.getByRole("button",{name:"The Lantern House",exact:true}).click();
  await expect(page.getByRole("button",{name:"The Lantern House",exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(page.getByRole("img",{name:"The Lantern House ground floor plan"})).toBeVisible();
  await expect(canvas).toHaveAttribute("data-model","/models/lantern-house.glb");
  await expect(studio).toHaveAttribute("data-scene-status","ready", {timeout:55_000});
  await page.getByRole("navigation",{name:"Studio navigation",exact:true}).getByRole("link",{name:"Materials"}).click();
  await expect(stage).toHaveAttribute("data-camera-progress","0.4600");
  await expect(page.getByRole("heading",{name:"The texture of clay."})).toBeInViewport();
  await page.reload();
  await expect(studio).toHaveAttribute("data-study","lantern");
  await expect(page).toHaveURL(/\?design=lantern#materials$/);
  await expect(page.getByRole("heading",{name:"The texture of clay."})).toBeInViewport();

  await page.getByRole("link",{name:"FORM. home",exact:true}).first().click();
  await page.getByRole("button",{name:"The Courtyard House",exact:true}).click();
  await expect(page.getByRole("button",{name:"The Courtyard House",exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(canvas).toHaveAttribute("data-model","/models/courtyard-house.glb");
  await expect(studio).toHaveAttribute("data-scene-status","ready", {timeout:55_000});
  expect(errors).toEqual([]);
});

test("mobile blueprint selection also updates the reduced-motion walkthrough", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/?design=ridge");
  await expect(page.getByRole("button",{name:"The Ridge House",exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByRole("button",{name:"The Lantern House",exact:true}).click();
  await expect(page.getByRole("img",{name:"The Lantern House ground floor plan"})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole("link",{name:"Enter the walkthrough"}).click();
  await expect(page.locator("#walkthrough").getByText("The Lantern House",{exact:true})).toBeInViewport();
  await expect(page.locator("#walkthrough .static-study-image")).toHaveAttribute("src","/images/lantern-exterior.webp");
  await expect(page.getByRole("heading",{name:"Sheltered by brick."})).toBeVisible();
});
