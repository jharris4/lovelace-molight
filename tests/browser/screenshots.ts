import { expect, test, type Page } from "@playwright/test";
import { api, logIn } from "./home-assistant.ts";

// Takes the README's pictures. The lights are made up, and the browser's clock is fixed, so a
// picture only changes when the row or Home Assistant's look does.
const NOW = new Date("2026-06-15T19:30:00-04:00");
const at = (time: string) => new Date(`2026-06-15T${time}:00-04:00`).toISOString();
const minutesAgo = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000).toISOString();

const level = (percent: number) => ({
  color_mode: "brightness",
  brightness: Math.round((percent / 100) * 255),
});

// In the order of the last change, the latest first.
const LIGHTS = [
  {
    id: "hallway",
    name: "Hallway",
    changed: minutesAgo(4),
    state: "off",
    molight_state: "idle",
    turned_off_by: "timer",
    occupancy_sensor: "binary_sensor.hallway_occupancy",
  },
  {
    id: "reading_lamp",
    name: "Reading Lamp",
    changed: minutesAgo(12),
    state: "on",
    ...level(40),
    molight_state: "occupied",
    turned_on_by: "occupancy",
    extended_until: at("19:55"),
  },
  {
    id: "kitchen",
    name: "Kitchen",
    changed: minutesAgo(25),
    state: "on",
    ...level(80),
    molight_state: "countdown",
    turned_on_by: "virtual",
    finishes_at: at("19:42"),
  },
  {
    id: "bathroom",
    name: "Bathroom",
    changed: minutesAgo(38),
    state: "off",
    molight_state: "idle",
    turned_off_by: "false_detection",
    occupancy_sensor: "binary_sensor.bathroom_occupancy",
    illuminance_sensor: "binary_sensor.bathroom_bright",
  },
  {
    id: "string_lights",
    name: "String Lights",
    changed: at("18:30"),
    state: "on",
    ...level(100),
    molight_state: "scheduled",
    turned_on_by: "schedule_start",
    schedule_next_change: at("23:30"),
  },
  {
    id: "garden",
    name: "Garden",
    changed: at("00:30"),
    state: "off",
    molight_state: "idle",
    turned_off_by: "schedule_end",
    schedule_mode: "follow",
    schedule_state: "off",
    schedule_next_change: at("20:00"),
  },
];

test.use({ viewport: { width: 420, height: 900 }, deviceScaleFactor: 2, locale: "en-US" });

test.beforeAll(async () => {
  await api("/api/states/binary_sensor.bathroom_bright", { state: "on" });
  for (const { id, name, changed: _, state, ...attributes } of LIGHTS) {
    await api(`/api/states/light.${id}`, {
      state,
      attributes: { friendly_name: name, supported_color_modes: ["brightness"], ...attributes },
    });
  }
});

async function takePicture(page: Page, view: string, file: string, lines: string[]) {
  await page.clock.setFixedTime(NOW);
  await logIn(page);
  await page.goto(`/screenshots-page/${view}`);
  const card = page.locator("hui-entities-card");
  const rows = card.locator("molight-entity-row");
  await expect(rows).toHaveCount(lines.length);
  // Home Assistant sets last_changed itself, so the rows get theirs here.
  await rows.evaluateAll(
    (elements, changed) => {
      for (const row of elements as any[]) {
        const states = { ...row.hass.states };
        for (const [id, last_changed] of changed) states[id] = { ...states[id], last_changed };
        row.hass = { ...row.hass, states };
      }
    },
    LIGHTS.map(({ id, changed }) => [`light.${id}`, changed]),
  );
  await expect(card.locator("molight-entity-row .secondary")).toHaveText(lines);
  // Without the page's background, the card's round corners stay transparent.
  await page.addStyleTag({
    content: "html { --primary-background-color: transparent !important; background: none !important; }",
  });
  await page.evaluate(() => document.fonts.ready);
  await card.screenshot({ path: `/out/${file}`, animations: "disabled", omitBackground: true });
}

test("the status", async ({ page }) => {
  await takePicture(page, "status", "entity-row.png", [
    "Off in 12 min",
    "Occupied until 7:55 PM",
    "On until 11:30 PM",
    "Auto-on",
    "On at 8:00 PM",
  ]);
});

test("the reasons", async ({ page }) => {
  await takePicture(page, "reason", "entity-row-reason.png", [
    "Timer finished · 4 min ago",
    "Occupancy · 12 min ago",
    "Manual · 25 min ago",
    "False detection · 38 min ago",
    "Schedule started · 1h ago",
    "Schedule ended · 19h ago",
  ]);
});

test("the card feature", async ({ page }) => {
  await page.clock.setFixedTime(NOW);
  await logIn(page);
  await page.goto("/screenshots-page/tiles");
  const section = page.locator("hui-section");
  await expect(section.locator("molight-card-feature .line")).toHaveText([
    "Off in 12 min",
    "Occupied until 7:55 PM",
    "On until 11:30 PM",
    "Auto-on",
    "On at 8:00 PM",
    "Too bright",
  ]);
  await page.addStyleTag({
    content: "html { --primary-background-color: transparent !important; background: none !important; }",
  });
  await page.evaluate(() => document.fonts.ready);
  await section.screenshot({ path: "/out/card-feature.png", animations: "disabled", omitBackground: true });
});
