import { expect, test, type Page } from "@playwright/test";
import { api, BASE_URL, CLIENT_ID, tokens } from "./home-assistant.ts";

// A made-up state: nothing answers its toggle, so only the template light tests that.
const setHallway = (attributes: Record<string, unknown>) =>
  api("/api/states/light.hallway_light", {
    state: "on",
    attributes: {
      friendly_name: "Hallway Light",
      supported_color_modes: ["brightness"],
      color_mode: "brightness",
      brightness: 204,
      turned_on_by: "occupancy",
      ...attributes,
    },
  });

async function openRows(page: Page) {
  await page.addInitScript(
    (value) => localStorage.setItem("hassTokens", value),
    JSON.stringify({
      ...tokens(),
      hassUrl: BASE_URL,
      clientId: CLIENT_ID,
      expires: Date.now() + 1_700_000,
    }),
  );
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
