import { expect, test, type Locator, type Page } from "@playwright/test";
import { api, logIn, setHallway } from "./home-assistant.ts";

async function openTiles(page: Page) {
  await logIn(page);
  await page.goto("/row-test/tiles");
  const features = page.locator("hui-tile-card molight-card-feature");
  await expect(features).toHaveCount(3);
  return { hallway: features.nth(0), why: features.nth(1), desk: features.nth(2) };
}

const calls = async () => Number((await api("/api/states/molight.calls")).state);
const moreInfo = (page: Page) => page.locator("ha-more-info-dialog .content");

/** A real tap in the middle, which lands on whatever is in front there. */
async function tap(page: Page, target: Locator) {
  const box = (await target.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

test("shows the line under a tile, and keeps the strip of a light with nothing to say", async ({
  page,
}) => {
  await setHallway({ molight_state: "occupied" });
  const { hallway, why, desk } = await openTiles(page);

  await expect(hallway.locator(".line")).toHaveText("Occupied");
  await expect(why.locator(".line")).toHaveText("Occupancy · just now");
  await expect(desk.locator(".line")).toHaveText("");
  await expect(desk.locator(".extend")).toHaveCount(0);

  const cards = page.locator("hui-tile-card");
  for (const elements of [page.locator("hui-tile-card molight-card-feature"), cards]) {
    const heights = await elements.evaluateAll((all) =>
      all.map((element) => element.getBoundingClientRect().height),
    );
    expect(heights[0]).toBeGreaterThan(30);
    expect(new Set(heights).size).toBe(1);
  }
});

test("counts down under a tile without a state change", async ({ page }) => {
  await setHallway({ molight_state: "occupied" });
  const { hallway } = await openTiles(page);
  const line = hallway.locator(".line");
  await expect(line).toHaveText("Occupied");

  await setHallway({
    molight_state: "countdown",
    finishes_at: new Date(Date.now() + 63_000).toISOString(),
  });
  const before = await api("/api/states/light.hallway_light");
  await expect(line).toHaveText("Off in 2 min");
  await expect(line).toHaveText("Off in 58 s");
  await expect(line).toHaveText("Off in 56 s");
  expect(await api("/api/states/light.hallway_light")).toEqual(before);
});

test("adds time with the button under a tile, and only the line opens more info", async ({
  page,
}) => {
  await setHallway({ molight_state: "occupied" });
  const { hallway, why } = await openTiles(page);
  const button = hallway.getByRole("button", { name: "Add 30 minutes" });
  await expect(hallway.locator(".line")).toHaveText("Occupied");
  await expect(button).toHaveCount(0);

  await setHallway({
    molight_state: "countdown",
    finishes_at: new Date(Date.now() + 170_000).toISOString(),
  });
  await expect(button).toHaveText("+30m");
  await expect(hallway.locator(".line")).toHaveText("Off in 3 min");
  await expect(why.locator(".extend")).toHaveCount(0);
  const strip = (await hallway.boundingBox())!;
  const box = (await button.boundingBox())!;
  expect(box.height).toBe(strip.height);
  expect(Math.round(box.x + box.width)).toBe(Math.round(strip.x + strip.width));

  const before = await calls();
  await button.click();
  await expect.poll(calls).toBe(before + 1);
  expect((await api("/api/states/molight.calls")).attributes.last).toEqual({
    entity_id: ["light.hallway_light"],
    duration: { minutes: 30 },
  });
  await button.press("Enter");
  await expect.poll(calls).toBe(before + 2);
  await expect(moreInfo(page)).toHaveCount(0);
  expect((await api("/api/states/light.hallway_light")).state).toBe("on");

  // The line takes no taps itself: one there is a tap on the card.
  await tap(page, hallway.locator(".line"));
  await expect(page.locator("ha-more-info-info")).toBeVisible();
  expect(await calls()).toBe(before + 2);
});

test("keeps the light on with the button under a tile in an occupied room", async ({ page }) => {
  await setHallway({ molight_state: "occupied", finishes_at: null, extended_until: null });
  const { hallway } = await openTiles(page);
  const button = hallway.getByRole("button", { name: "Keep on for at least 30 minutes" });
  await expect(button).toHaveText("+30m");
  const before = await calls();
  await button.click();
  await expect.poll(calls).toBe(before + 1);
  await expect(moreInfo(page)).toHaveCount(0);
});

test("says under a tile what keeps an off light off, and nothing for an unavailable one", async ({
  page,
}) => {
  const SENSOR = "binary_sensor.hallway_bright";
  const setBright = (state: string) =>
    api(`/api/states/${SENSOR}`, { state, attributes: { device_class: "light" } });
  const idle = {
    molight_state: "idle",
    occupancy_sensor: "binary_sensor.hallway",
    illuminance_sensor: SENSOR,
  };
  await setBright("off");
  await setHallway(idle, "off");
  const { hallway } = await openTiles(page);
  const line = hallway.locator(".line");
  await expect(line).toHaveText("Auto-on");
  await setBright("on");
  await expect(line).toHaveText("Too bright");
  await setBright("off");
  await expect(line).toHaveText("Auto-on");

  // The tile says "Unavailable" itself. An unavailable entity has lost its attributes.
  await api("/api/states/light.hallway_light", {
    state: "unavailable",
    attributes: { friendly_name: "Hallway Light" },
  });
  await expect(line).toHaveText("");
  await expect(page.locator("hui-tile-card").first()).toContainText("Unavailable");
  await setHallway(idle, "off");
  await expect(line).toHaveText("Auto-on");
});

test("is offered for a MoLight light only, and refuses options that cannot work", async ({
  page,
}) => {
  await setHallway({ molight_state: "occupied" });
  const { hallway } = await openTiles(page);
  const result = await hallway.evaluate((element: any) => {
    const entry = (window as any).customCardFeatures.find(
      (feature: any) => feature.type === "molight-card-feature",
    );
    const offered = (entity_id?: string) => entry.isSupported(element.hass, { entity_id });
    const refusal = (options: object) => {
      const feature = document.createElement("molight-card-feature") as any;
      try {
        feature.setConfig({ type: "custom:molight-card-feature", ...options });
        return "";
      } catch (error) {
        return (error as Error).message;
      }
    };
    return {
      name: entry.name,
      configurable: entry.configurable,
      offered: [
        offered("light.hallway_light"),
        offered("light.desk_lamp"),
        offered("light.nowhere"),
        offered(undefined),
      ],
      stub: element.constructor.getStubConfig(),
      form: element.constructor.getConfigForm().schema.map((field: any) => field.name),
      refusals: [
        {},
        { info: "reason" },
        { extend: 1440 },
        { extend: 0 },
        { extend: "30" },
        { info: "why" },
        { extend: 30, info: "reason" },
      ].map(refusal),
    };
  });
  expect(result).toEqual({
    name: "MoLight status",
    configurable: true,
    offered: [true, false, false, false],
    stub: { type: "custom:molight-card-feature" },
    form: ["info", "extend"],
    refusals: [
      "",
      "",
      "",
      "extend must be a whole number of minutes from 1 to 1440",
      "extend must be a whole number of minutes from 1 to 1440",
      "info must be status or reason",
      "extend needs info: status, which shows the timer",
    ],
  });
});
