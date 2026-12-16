import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  clockFormat,
  extendButton,
  rowText,
  type ClockFormat,
  type RowOptions,
} from "../src/row-text.ts";

// Tuesday, December 15, 2026, 6:00 PM in Toronto.
const NOW = Date.parse("2026-12-15T18:00:00-05:00");
const CLOCK: ClockFormat = { hour12: true, timeZone: "America/Toronto" };
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

type Attributes = Record<string, unknown>;

const at = (ms: number) => new Date(NOW + ms).toISOString();

function show(
  state: string,
  attributes: Attributes,
  options: Partial<RowOptions> = {},
  { now = NOW, clock = CLOCK, last_changed = at(-25 * MINUTE) as string | undefined } = {},
) {
  return rowText(
    { state, attributes, last_changed },
    { info: "status", show_brightness: true, ...options },
    now,
    clock,
  );
}

const status = (state: string, attributes: Attributes, clock = CLOCK) =>
  show(state, attributes, {}, { clock }).line;
const reason = (state: string, attributes: Attributes) =>
  show(state, attributes, { info: "reason" }).line;

describe("info: status, light on", () => {
  const finishes_at = at(12 * MINUTE);
  const until = "2026-12-15T23:30:00-05:00";
  const cases: [string, Attributes, string][] = [
    ["occupied", { molight_state: "occupied" }, "Occupied"],
    ["active with a timer", { molight_state: "active", finishes_at }, "Off in 12 min"],
    ["countdown with a timer", { molight_state: "countdown", finishes_at }, "Off in 12 min"],
    ["active with no timer", { molight_state: "active", finishes_at: null }, ""],
    ["active with finishes_at missing", { molight_state: "active" }, ""],
    ["active with an unreadable finishes_at", { molight_state: "active", finishes_at: "soon" }, ""],
    ["countdown with no timer", { molight_state: "countdown", finishes_at: null }, ""],
    ["auto-off held", { molight_state: "active", auto_off_held: true }, "Held on"],
    ["auto-off held in countdown", { molight_state: "countdown", auto_off_held: true }, "Held on"],
    ["occupied and held", { molight_state: "occupied", auto_off_held: true }, "Occupied"],
    ["effect", { molight_state: "effect", finishes_at: at(20 * SECOND) }, "Turning off in 20 s"],
    ["warn", { molight_state: "warn", finishes_at: at(20 * SECOND) }, "Turning off in 20 s"],
    ["warn with finishes_at missing", { molight_state: "warn" }, "Turning off"],
    ["scheduled", { molight_state: "scheduled", schedule_next_change: until }, "On until 11:30 PM"],
    [
      "scheduled until another day",
      { molight_state: "scheduled", schedule_next_change: "2026-12-16T06:45:00-05:00" },
      "On until Wed 6:45 AM",
    ],
    [
      "scheduled with no next change",
      { molight_state: "scheduled", schedule_next_change: null },
      "On schedule",
    ],
    ["scheduled, next change missing", { molight_state: "scheduled" }, "On schedule"],
    ["standby", { molight_state: "standby", standby_brightness: 1 }, "Standby"],
    ["idle", { molight_state: "idle", occupancy_sensor: "binary_sensor.den" }, ""],
    ["an unknown state", { molight_state: "dancing", finishes_at }, ""],
    ["a null state", { molight_state: null, finishes_at }, ""],
  ];
  for (const [name, attributes, expected] of cases) {
    test(name, () => assert.equal(status("on", attributes), expected));
  }
});

describe("info: status, light that drops to standby", () => {
  const timer = (molight_state: string, seconds: number, more: Attributes = {}) =>
    status("on", {
      molight_state,
      finishes_at: at(seconds * SECOND),
      standby_brightness: 1,
      standby_suppressed: false,
      ...more,
    });

  test("active", () => assert.equal(timer("active", 720), "Standby in 12 min"));
  test("countdown", () => assert.equal(timer("countdown", 720), "Standby in 12 min"));
  test("effect", () => assert.equal(timer("effect", 20), "Standby in 20 s"));
  test("warn", () => assert.equal(timer("warn", 20), "Standby in 20 s"));
  test("warn with finishes_at missing", () =>
    assert.equal(timer("warn", 20, { finishes_at: undefined }), ""));
  test("standby_suppressed missing", () =>
    assert.equal(timer("active", 720, { standby_suppressed: undefined }), "Standby in 12 min"));
  test("standby suppressed: active", () =>
    assert.equal(timer("active", 720, { standby_suppressed: true }), "Off in 12 min"));
  test("standby suppressed: warn", () =>
    assert.equal(timer("warn", 20, { standby_suppressed: true }), "Turning off in 20 s"));
  test("no standby", () =>
    assert.equal(timer("active", 720, { standby_brightness: null }), "Off in 12 min"));
});

describe("info: status, light off", () => {
  const off = (attributes: Attributes, clock = CLOCK) =>
    status("off", { molight_state: "idle", ...attributes }, clock);
  const follow = {
    schedule_mode: "follow",
    schedule_state: "off",
    schedule_next_change: "2026-12-15T20:00:00-05:00",
  };

  test("schedule turns it on today", () => assert.equal(off(follow), "On at 8:00 PM"));
  test("schedule turns it on another day", () =>
    assert.equal(
      off({ ...follow, schedule_next_change: "2026-12-16T20:00:00-05:00" }),
      "On Wed at 8:00 PM",
    ));
  test("schedule comes before auto-on", () =>
    assert.equal(off({ ...follow, occupancy_sensor: "binary_sensor.den" }), "On at 8:00 PM"));
  test("off by hand while the schedule is on", () =>
    assert.equal(off({ ...follow, schedule_state: "on" }), ""));
  test("off by hand while the schedule is on, with an occupancy sensor", () =>
    assert.equal(
      off({ ...follow, schedule_state: "on", occupancy_sensor: "binary_sensor.den" }),
      "Auto-on",
    ));
  for (const schedule_mode of ["gate_turn_off", null, undefined]) {
    test(`schedule mode ${schedule_mode}`, () => assert.equal(off({ ...follow, schedule_mode }), ""));
  }
  for (const schedule_next_change of [null, undefined, "later"]) {
    test(`next change ${schedule_next_change}`, () =>
      assert.equal(off({ ...follow, schedule_next_change }), ""));
  }
  for (const schedule_state of [null, undefined]) {
    test(`schedule state ${schedule_state}`, () =>
      assert.equal(off({ ...follow, schedule_state }), ""));
  }

  test("occupancy sensor", () =>
    assert.equal(off({ occupancy_sensor: "binary_sensor.den" }), "Auto-on"));
  test("door sensor", () => assert.equal(off({ door_sensor: "binary_sensor.door" }), "Auto-on"));
  test("turn-on trigger", () => assert.equal(off({ turn_on_trigger_count: 1 }), "Auto-on"));
  test("only a maintain occupancy sensor", () =>
    assert.equal(
      off({
        occupancy_sensor: null,
        maintain_occupancy_sensor: "binary_sensor.den",
        door_sensor: null,
        turn_on_trigger_count: 0,
      }),
      "",
    ));
  test("nothing that turns it on", () => assert.equal(off({}), ""));
  test("an unknown state", () =>
    assert.equal(off({ molight_state: "dancing", occupancy_sensor: "binary_sensor.den" }), ""));
});

describe("info: reason", () => {
  const on: [unknown, string][] = [
    ["virtual", "Manual"],
    ["physical", "Manual"],
    ["occupancy", "Occupancy"],
    ["door", "Door"],
    ["turn_on_trigger", "Trigger"],
    ["illuminance", "Got dark"],
    ["resume", "Got dark"],
    ["schedule_start", "Schedule started"],
    ["wrapped", "Inner light"],
    ["startup", "Restart"],
    [null, "On"],
    [undefined, "On"],
    ["magic", "On"],
    ["constructor", "On"],
  ];
  for (const [turned_on_by, word] of on) {
    test(`turned on by ${turned_on_by}`, () =>
      assert.equal(
        reason("on", { molight_state: "active", turned_on_by, turned_off_by: "timer" }),
        `${word} · 25 min ago`,
      ));
  }
  for (const turned_on_by of [null, undefined, "magic"]) {
    test(`at standby, turned on by ${turned_on_by}`, () =>
      assert.equal(
        reason("on", { molight_state: "standby", turned_on_by }),
        "Standby · 25 min ago",
      ));
  }

  const off: [unknown, string][] = [
    ["virtual", "Manual"],
    ["physical", "Manual"],
    ["timer", "Timer finished"],
    ["false_detection", "False detection"],
    ["turn_off_trigger", "Trigger"],
    ["bright", "Got bright"],
    ["schedule_end", "Schedule ended"],
    ["wrapped", "Inner light"],
    ["startup", "Restart"],
    ["rejected", "Turn-on failed"],
    ["gone", "Real light removed"],
    [null, "Off"],
    [undefined, "Off"],
    ["magic", "Off"],
  ];
  for (const [turned_off_by, word] of off) {
    test(`turned off by ${turned_off_by}`, () =>
      assert.equal(
        reason("off", { molight_state: "idle", turned_on_by: "door", turned_off_by }),
        `${word} · 25 min ago`,
      ));
  }

  test("an unknown molight_state keeps its reason", () =>
    assert.equal(
      reason("on", { molight_state: "dancing", turned_on_by: "door" }),
      "Door · 25 min ago",
    ));
  test("neither on nor off", () => assert.equal(reason("unknown", { molight_state: null }), ""));
  test("last_changed missing", () =>
    assert.deepEqual(
      rowText(
        { state: "on", attributes: { molight_state: "active", turned_on_by: "door" } },
        { info: "reason", show_brightness: true },
        NOW,
        CLOCK,
      ),
      { line: "Door", brightness: "" },
    ));
});

describe("entities that are not MoLight lights", () => {
  for (const info of ["status", "reason"] as const) {
    test(`another light, info: ${info}`, () =>
      assert.deepEqual(show("on", { brightness: 128 }, { info }), { line: "", brightness: "50%" }));
    test(`a switch, info: ${info}`, () =>
      assert.deepEqual(show("on", {}, { info }), { line: "", brightness: "" }));
    test(`an unavailable MoLight light, info: ${info}`, () =>
      assert.deepEqual(
        show("unavailable", { molight_state: "active", brightness: 128 }, { info }),
        { line: "Unavailable", brightness: "" },
      ));
    test(`an unavailable switch, info: ${info}`, () =>
      assert.deepEqual(show("unavailable", {}, { info }), { line: "Unavailable", brightness: "" }));
  }
});

describe("brightness", () => {
  const percent = (state: string, brightness: unknown, options: Partial<RowOptions> = {}) =>
    show(state, { molight_state: "occupied", brightness }, options).brightness;

  test("full", () => assert.equal(percent("on", 255), "100%"));
  test("rounded", () => assert.equal(percent("on", 77), "30%"));
  test("never 0% while on", () => assert.equal(percent("on", 1), "1%"));
  test("does not dim", () => assert.equal(percent("on", null), ""));
  test("off", () => assert.equal(percent("off", 128), ""));
  test("show_brightness: false", () =>
    assert.equal(percent("on", 128, { show_brightness: false }), ""));
});

describe("countdown", () => {
  const left = (ms: number) =>
    show("on", { molight_state: "active", finishes_at: at(ms) });
  const cases: [number, string, number | undefined][] = [
    [2 * HOUR + 5 * MINUTE, "Off in 2h 5m", MINUTE],
    [2 * HOUR + 4 * MINUTE + 1, "Off in 2h 5m", 1],
    [HOUR + 1, "Off in 1h 1m", 1],
    [HOUR, "Off in 1h 0m", MINUTE],
    [59 * MINUTE + 1, "Off in 1h 0m", 1],
    [59 * MINUTE, "Off in 59 min", MINUTE],
    [11 * MINUTE + 20 * SECOND, "Off in 12 min", 20 * SECOND],
    [MINUTE + 1, "Off in 2 min", 1],
    [MINUTE, "Off in 1 min", SECOND],
    [59 * SECOND + 1, "Off in 1 min", 1],
    [59 * SECOND, "Off in 59 s", SECOND],
    [19 * SECOND + 400, "Off in 20 s", 400],
    [1, "Off in 1 s", 1],
    [0, "Off in 0 s", undefined],
    [-5 * SECOND, "Off in 0 s", undefined],
  ];
  for (const [ms, line, refreshIn] of cases) {
    test(`${ms} ms left`, () =>
      assert.deepEqual(left(ms), { line, refreshIn, brightness: "" }));
  }
});

describe("the button that adds time", () => {
  const ACTION = { molight: { extend_timer: {} } };
  const button = (
    attributes: Attributes,
    { state = "on", options = { extend: 30 } as Partial<RowOptions>, services = ACTION as object } = {},
  ) =>
    extendButton(
      { state, attributes },
      { info: "status", show_brightness: true, ...options },
      services as Record<string, Record<string, unknown>>,
    );
  const finishes_at = at(3 * MINUTE);
  const running = { molight_state: "countdown", finishes_at };

  const labels: [number, string, string][] = [
    [1, "+1m", "Add 1 minute"],
    [30, "+30m", "Add 30 minutes"],
    [60, "+1h", "Add 1 hour"],
    [61, "+1h 1m", "Add 1 hour 1 minute"],
    [90, "+1h 30m", "Add 1 hour 30 minutes"],
    [1440, "+24h", "Add 24 hours"],
  ];
  for (const [extend, label, name] of labels) {
    test(`extend: ${extend}`, () =>
      assert.deepEqual(button(running, { options: { extend } }), { label, name }));
  }

  for (const molight_state of ["active", "countdown", "effect", "warn"]) {
    test(`shows in ${molight_state}`, () =>
      assert.equal(button({ molight_state, finishes_at })?.label, "+30m"));
  }
  for (const value of [null, undefined, "soon"]) {
    test(`hidden with finishes_at ${value}`, () =>
      assert.equal(button({ molight_state: "active", finishes_at: value }), undefined));
  }
  for (const state of ["off", "unavailable", "unknown"]) {
    test(`hidden when ${state}`, () => assert.equal(button(running, { state }), undefined));
  }
  test("hidden without the option", () =>
    assert.equal(button(running, { options: {} }), undefined));
  test("hidden without MoLight", () =>
    assert.equal(button(running, { services: { light: {} } }), undefined));
  test("hidden with a MoLight that lacks the action", () =>
    assert.equal(button(running, { services: { molight: {} } }), undefined));
});

describe("time ago", () => {
  const ago = (ms: number) =>
    show(
      "on",
      { molight_state: "active", turned_on_by: "door" },
      { info: "reason" },
      { last_changed: at(-ms) },
    );
  const cases: [number, string, number][] = [
    [-5 * SECOND, "just now", MINUTE],
    [0, "just now", MINUTE],
    [MINUTE - 1, "just now", 1],
    [MINUTE, "1 min ago", MINUTE],
    [HOUR - 1, "59 min ago", 1],
    [HOUR, "1h ago", MINUTE],
    [2 * HOUR - 1, "1h ago", 1],
    [DAY - 1, "23h ago", 1],
    [DAY, "1d ago", MINUTE],
    [3 * DAY + 5 * HOUR, "3d ago", MINUTE],
  ];
  for (const [ms, text, refreshIn] of cases) {
    test(`${ms} ms ago`, () =>
      assert.deepEqual(ago(ms), { line: `Door · ${text}`, refreshIn, brightness: "" }));
  }
});

describe("clock times", () => {
  const scheduled = { molight_state: "scheduled", schedule_next_change: "2026-12-16T01:05:00Z" };

  test("24 hour", () =>
    assert.equal(
      status("on", scheduled, { hour12: false, timeZone: "America/Toronto" }),
      "On until 20:05",
    ));
  test("midnight in 24 hour", () =>
    assert.equal(
      status(
        "on",
        { ...scheduled, schedule_next_change: "2026-12-16T00:00:00-05:00" },
        { hour12: false, timeZone: "America/Toronto" },
      ),
      "On until Wed 00:00",
    ));
  test("today is decided in the time zone shown", () => {
    const now = Date.parse("2026-12-15T22:00:00Z");
    const line = (timeZone: string) =>
      show("on", scheduled, {}, { now, clock: { hour12: true, timeZone } }).line;
    assert.equal(line("America/Toronto"), "On until 8:05 PM");
    assert.equal(line("Europe/Paris"), "On until Wed 2:05 AM");
  });
  test("the weekday goes at midnight", () => {
    const entity = { ...scheduled, schedule_next_change: "2026-12-16T06:45:00-05:00" };
    const midnight = Date.parse("2026-12-16T00:00:00-05:00");
    const before = show("on", entity, {}, { now: midnight - 10 * SECOND });
    assert.equal(before.line, "On until Wed 6:45 AM");
    assert.equal(before.refreshIn, 10 * SECOND);
    assert.equal(show("on", entity, {}, { now: midnight }).line, "On until 6:45 AM");
  });
  test("a time today needs no refresh", () =>
    assert.equal(show("on", scheduled).refreshIn, undefined));
});

describe("clockFormat", () => {
  test("12 and 24 hour", () => {
    assert.equal(clockFormat({ language: "de", time_format: "12" }).hour12, true);
    assert.equal(clockFormat({ language: "en", time_format: "24" }).hour12, false);
  });
  test("from the language", () => {
    assert.equal(clockFormat({ language: "en", time_format: "language" }).hour12, true);
    assert.equal(clockFormat({ language: "de", time_format: "language" }).hour12, false);
  });
  test("the server's time zone only when chosen", () => {
    const zone = (time_zone: string) =>
      clockFormat({ time_format: "12", time_zone }, "America/Toronto").timeZone;
    assert.equal(zone("server"), "America/Toronto");
    assert.equal(zone("local"), undefined);
  });
  test("no locale", () => assert.equal(clockFormat(undefined).timeZone, undefined));
});
