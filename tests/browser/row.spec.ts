import { expect, test, type Page } from "@playwright/test";
import { api, logIn, setHallway } from "./home-assistant.ts";

async function openRows(page: Page) {
  await logIn(page);
  await page.goto("/row-test/rows");
  const rows = page.locator("hui-entities-card molight-entity-row");
  await expect(rows).toHaveCount(3);
  return { desk: rows.nth(0), hallway: rows.nth(1), why: rows.nth(2) };
}

test("shows the name, the second line and the brightness in an entities card", async ({ page }) => {
  await setHallway({ molight_state: "occupied" });
  const { desk, hallway, why } = await openRows(page);

  await expect(hallway.locator(".info")).toContainText("Hallway Light");
  await expect(hallway.locator(".secondary")).toHaveText("Occupied");
  await expect(hallway.locator(".brightness")).toHaveText("80%");

  await expect(why.locator(".info")).toContainText("Why");
  await expect(why.locator(".secondary")).toHaveText("Occupancy · just now");
  await expect(why.locator(".brightness")).toHaveCount(0);

  await expect(desk.locator(".info")).toHaveText("Desk Lamp");
  await expect(desk.locator(".secondary")).toHaveCount(0);

  const heights = await Promise.all(
    [desk, hallway, why].map(async (row) => (await row.boundingBox())?.height),
  );
  expect(new Set(heights).size).toBe(1);
});

test("toggles the light, from the row and from the card's header", async ({ page }) => {
  await setHallway({ molight_state: "occupied" });
  const { desk } = await openRows(page);
  const lamp = async () => (await api("/api/states/light.desk_lamp")).state;
  expect(await lamp()).toBe("off");

  const toggle = desk.locator("ha-entity-toggle");
  await toggle.click();
  await expect.poll(lamp).toBe("on");
  await expect(desk.locator(".brightness")).toHaveText("50%");
  await toggle.click();
  await expect.poll(lamp).toBe("off");
  await expect(desk.locator(".brightness")).toHaveCount(0);
  await expect(page.locator("ha-more-info-dialog .content")).toHaveCount(0);

  await toggle.click();
  await expect.poll(lamp).toBe("on");
  await page.locator("hui-entities-toggle").click();
  await expect.poll(lamp).toBe("off");
});

test("opens more info on a tap", async ({ page }) => {
  await setHallway({ molight_state: "occupied" });
  const { desk } = await openRows(page);
  await desk.locator(".info").click();
  await expect(page.locator("ha-more-info-info")).toBeVisible();
});

test("counts down without a state change", async ({ page }) => {
  await setHallway({ molight_state: "occupied" });
  const { hallway } = await openRows(page);
  const line = hallway.locator(".secondary");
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

test("says that a bright room keeps an off light off, from its illuminance sensor", async ({
  page,
}) => {
  const SENSOR = "binary_sensor.hallway_bright";
  const setBright = (state: string) =>
    api(`/api/states/${SENSOR}`, { state, attributes: { device_class: "light" } });
  await setBright("off");
  await setHallway(
    { molight_state: "idle", occupancy_sensor: "binary_sensor.hallway", illuminance_sensor: SENSOR },
    "off",
  );
  const { hallway } = await openRows(page);
  const line = hallway.locator(".secondary");
  await expect(line).toHaveText("Auto-on");

  // Only the sensor changes from here on: the light's own state stays as it is.
  const before = await api("/api/states/light.hallway_light");
  await setBright("on");
  await expect(line).toHaveText("Too bright");
  await setBright("unavailable");
  await expect(line).toHaveText("Auto-on");
  await setBright("on");
  await expect(line).toHaveText("Too bright");
  await setBright("off");
  await expect(line).toHaveText("Auto-on");
  expect(await api("/api/states/light.hallway_light")).toEqual(before);
});

test("adds time with the button, and opens no more info", async ({ page }) => {
  await setHallway({ molight_state: "occupied" });
  const { desk, hallway } = await openRows(page);
  const button = hallway.getByRole("button", { name: "Add 30 minutes" });
  await expect(hallway.locator(".secondary")).toHaveText("Occupied");
  await expect(button).toHaveCount(0);

  await setHallway({
    molight_state: "countdown",
    finishes_at: new Date(Date.now() + 170_000).toISOString(),
  });
  await expect(button).toHaveText("+30m");
  await expect(hallway.locator(".secondary")).toHaveText("Off in 3 min");
  expect((await hallway.boundingBox())?.height).toBe((await desk.boundingBox())?.height);

  const calls = async () => Number((await api("/api/states/molight.calls")).state);
  const before = await calls();
  await button.click();
  await expect.poll(calls).toBe(before + 1);
  expect((await api("/api/states/molight.calls")).attributes.last).toEqual({
    entity_id: ["light.hallway_light"],
    duration: { minutes: 30 },
  });
  await button.dblclick();
  await expect.poll(calls).toBe(before + 3);
  await button.press("Enter");
  await expect.poll(calls).toBe(before + 4);
  await expect(page.locator("ha-more-info-dialog .content")).toHaveCount(0);
  expect((await api("/api/states/light.hallway_light")).state).toBe("on");
});

test("keeps the light on with the button in an occupied room", async ({ page }) => {
  await setHallway({ molight_state: "occupied", finishes_at: null, extended_until: null });
  const { hallway } = await openRows(page);
  const line = hallway.locator(".secondary");
  const button = hallway.getByRole("button", { name: "Keep on for at least 30 minutes" });
  await expect(line).toHaveText("Occupied");
  await expect(button).toHaveText("+30m");

  const calls = async () => Number((await api("/api/states/molight.calls")).state);
  const before = await calls();
  await button.click();
  await expect.poll(calls).toBe(before + 1);
  expect((await api("/api/states/molight.calls")).attributes.last).toEqual({
    entity_id: ["light.hallway_light"],
    duration: { minutes: 30 },
  });
  await expect(page.locator("ha-more-info-dialog .content")).toHaveCount(0);
  expect((await api("/api/states/light.hallway_light")).state).toBe("on");

  // The stand-in only records the call, so the end it would set is set here, a few seconds ahead.
  await setHallway({
    molight_state: "occupied",
    finishes_at: null,
    extended_until: new Date(Date.now() + 5_000).toISOString(),
  });
  const after = await api("/api/states/light.hallway_light");
  await expect(line).toHaveText(/Occupied until \d+:\d\d [AP]M/);
  await expect(hallway.getByRole("button", { name: "Add 30 minutes" })).toHaveText("+30m");
  // The end passes with no new state.
  await expect(line).toHaveText("Occupied");
  await expect(button).toHaveText("+30m");
  expect(await api("/api/states/light.hallway_light")).toEqual(after);
});

test("shows the button only while Home Assistant has the action", async ({ page }) => {
  const setAction = (exists: boolean) => api("/api/events/molight_test_action", { exists });
  await setHallway({
    molight_state: "countdown",
    finishes_at: new Date(Date.now() + 600_000).toISOString(),
  });
  await setAction(false);
  try {
    const { hallway } = await openRows(page);
    await expect(hallway.locator(".secondary")).toContainText("Off in");
    await expect(hallway.locator(".extend")).toHaveCount(0);
    // No state changes here: the new action alone has to bring the button.
    await setAction(true);
    await expect(hallway.locator(".extend")).toHaveText("+30m");
  } finally {
    await setAction(true);
  }
});

test("refuses an extend option that cannot work", async ({ page }) => {
  await openRows(page);
  const errors = await page.evaluate(() =>
    [
      { extend: 1 },
      { extend: 1440 },
      { extend: 0 },
      { extend: 1441 },
      { extend: 2.5 },
      { extend: "30" },
      { extend: 30, info: "reason" },
    ].map((options) => {
      const row = document.createElement("molight-entity-row") as any;
      try {
        row.setConfig({ entity: "light.hallway_light", ...options });
        return "";
      } catch (error) {
        return (error as Error).message;
      }
    }),
  );
  const range = "extend must be a whole number of minutes from 1 to 1440";
  expect(errors).toEqual([
    "",
    "",
    range,
    range,
    range,
    range,
    "extend needs info: status, which shows the timer",
  ]);
});
