export interface EntityState {
  state: string;
  attributes: Record<string, unknown>;
  last_changed?: string;
}

export interface RowOptions {
  info: "status" | "reason";
  show_brightness: boolean;
  /** Minutes that the button keeps the light on longer; no button when left out. */
  extend?: number;
}

export interface ClockFormat {
  hour12: boolean;
  /** The browser's own time zone when left out. */
  timeZone?: string;
}

export interface RowText {
  /** The second line, empty when there is nothing to say. */
  line: string;
  /** The percentage beside the toggle, empty when there is none. */
  brightness: string;
  /** Milliseconds until the line changes with no new state; undefined if it cannot. */
  refreshIn?: number;
}

export interface ExtendButton {
  label: string;
  /** What a screen reader says. */
  name: string;
}

type Line = Pick<RowText, "line" | "refreshIn">;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/** The schedule modes that keep an off light from turning on by itself outside the window. */
const GATE_MODES = new Set(["gate_turn_off", "gate_switch", "gate_keep"]);

const TURNED_ON_BY = new Map([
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
]);

const TURNED_OFF_BY = new Map([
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
]);

/**
 * Turn an entity's state, the row's options and the current time into what the row shows.
 * `illuminance` is the state of the entity that illuminanceSensor names, if there is one.
 */
export function rowText(
  entity: EntityState,
  options: RowOptions,
  now: number,
  clock: ClockFormat,
  illuminance?: string,
): RowText {
  if (entity.state === "unavailable") return { line: "Unavailable", brightness: "" };
  const brightness = options.show_brightness ? brightnessText(entity) : "";
  if (entity.attributes.molight_state === undefined) return { line: "", brightness };
  const line =
    options.info === "reason"
      ? reasonLine(entity, now)
      : statusLine(entity, now, clock, illuminance);
  return { ...line, brightness };
}

/** The light's illuminance sensor, the one other entity whose state the line depends on. */
export function illuminanceSensor(entity: EntityState | undefined): string | undefined {
  const sensor = entity?.attributes.illuminance_sensor;
  return typeof sensor === "string" && sensor ? sensor : undefined;
}

/** The button that adds time, undefined unless a timer runs or the room is occupied. */
export function extendButton(
  { state, attributes }: EntityState,
  { extend }: RowOptions,
  services: Record<string, Record<string, unknown>>,
  now: number,
): ExtendButton | undefined {
  if (extend === undefined || !services.molight?.extend_timer || state !== "on") return undefined;
  const timerRuns = timestamp(attributes.finishes_at) !== undefined;
  // A MoLight without the attribute ignores a call in an occupied room.
  const occupied =
    attributes.molight_state === "occupied" && attributes.extended_until !== undefined;
  if (!timerRuns && !occupied) return undefined;
  const hours = Math.floor(extend / 60);
  const minutes = extend % 60;
  const label = [hours && `${hours}h`, minutes && `${minutes}m`].filter(Boolean).join(" ");
  const name = [hours && plural(hours, "hour"), minutes && plural(minutes, "minute")]
    .filter(Boolean)
    .join(" ");
  const adds = timerRuns || extendedUntil(attributes, now) !== undefined;
  return { label: `+${label}`, name: adds ? `Add ${name}` : `Keep on for at least ${name}` };
}

const plural = (count: number, unit: string) => `${count} ${unit}${count === 1 ? "" : "s"}`;

function brightnessText({ state, attributes }: EntityState): string {
  const { brightness } = attributes;
  if (state !== "on" || typeof brightness !== "number" || brightness <= 0) return "";
  return `${Math.max(1, Math.round((brightness / 255) * 100))}%`;
}

function statusLine(
  entity: EntityState,
  now: number,
  clock: ClockFormat,
  illuminance: string | undefined,
): Line {
  const { attributes } = entity;
  const finishesAt = timestamp(attributes.finishes_at);
  const toStandby = attributes.standby_brightness != null && attributes.standby_suppressed !== true;
  switch (attributes.molight_state) {
    case "occupied":
      return occupiedLine(attributes, now, clock);
    case "active":
    case "countdown":
      if (attributes.auto_off_held === true) return { line: "Held on" };
      if (finishesAt === undefined) return { line: "" };
      return countdown(toStandby ? "Standby in" : "Off in", finishesAt - now);
    case "effect":
    case "warn":
      if (finishesAt === undefined) return { line: toStandby ? "" : "Turning off" };
      return countdown(toStandby ? "Standby in" : "Turning off in", finishesAt - now);
    case "scheduled": {
      const until = timestamp(attributes.schedule_next_change);
      if (until === undefined) return { line: "On schedule" };
      const { day, time, refreshIn } = clockTime(until, now, clock);
      return { line: day ? `On until ${day} ${time}` : `On until ${time}`, refreshIn };
    }
    case "standby":
      return { line: "Standby" };
    case "idle":
      return entity.state === "off" ? offLine(entity, now, clock, illuminance) : { line: "" };
    default:
      return { line: "" };
  }
}

function occupiedLine(
  attributes: EntityState["attributes"],
  now: number,
  clock: ClockFormat,
): Line {
  const until = extendedUntil(attributes, now);
  if (until === undefined) return { line: "Occupied" };
  const left = until - now;
  const { day, time } = clockTime(until, now, clock);
  // The weekday does not fit beside the button on a phone, and within a day the time is enough.
  if (left < DAY) return { line: `Occupied until ${time}`, refreshIn: left };
  // Still today, on the day the clocks go back, has no weekday.
  const when = day ? `${day} ${time}` : time;
  return { line: `Occupied until ${when}`, refreshIn: MINUTE - (now % MINUTE) };
}

/** The end that extend_timer set. MoLight writes no new state when it passes in an occupied room. */
function extendedUntil(attributes: EntityState["attributes"], now: number): number | undefined {
  const until = timestamp(attributes.extended_until);
  return until !== undefined && until > now ? until : undefined;
}

function offLine(
  entity: EntityState,
  now: number,
  clock: ClockFormat,
  illuminance: string | undefined,
): Line {
  const { attributes } = entity;
  const { schedule_mode: mode, schedule_state: schedule } = attributes;
  const nextChange = timestamp(attributes.schedule_next_change);
  if (mode === "follow" && schedule === "off" && nextChange !== undefined) {
    const { day, time, refreshIn } = clockTime(nextChange, now, clock);
    return { line: day ? `On ${day} at ${time}` : `On at ${time}`, refreshIn };
  }
  // The sensor is on while the room is bright, which keeps an off light off.
  const bright = illuminanceSensor(entity) !== undefined && illuminance === "on";
  const autoOn =
    attributes.occupancy_sensor ||
    attributes.door_sensor ||
    Number(attributes.turn_on_trigger_count) > 0;
  if (!autoOn) return bright ? resumeLine(attributes, now) : { line: "" };
  // The light's own system turns it on for occupancy and skips the schedule and illuminance gates.
  if (attributes.occupancy_turn_on === "own_system") return { line: "Auto-on" };
  if (GATE_MODES.has(String(mode))) {
    if (schedule === "off") {
      if (nextChange === undefined) return { line: "Outside schedule" };
      const { day, time, refreshIn } = clockTime(nextChange, now, clock);
      return { line: `Auto-on from ${day ? `${day} ${time}` : time}`, refreshIn };
    }
    // MoLight turns nothing on while it cannot read the schedule. An older MoLight has no
    // schedule_state at all, and then the row cannot tell.
    if (schedule === null) return { line: "Schedule unavailable" };
  }
  return { line: bright ? "Too bright" : "Auto-on" };
}

/** A light that going bright turned off: until its on-period ends, going dark turns it back on. */
function resumeLine(attributes: EntityState["attributes"], now: number): Line {
  const until = timestamp(attributes.bright_resume_until);
  if (attributes.bright_forced_off !== true || until === undefined || until <= now) {
    return { line: "" };
  }
  // With no turn-off timeout the end is in the year 9999, more than a timer can wait.
  return { line: "Too bright", refreshIn: Math.min(until - now, DAY) };
}

function reasonLine({ state, attributes, last_changed }: EntityState, now: number): Line {
  let reason: string;
  if (state === "on") {
    reason =
      TURNED_ON_BY.get(String(attributes.turned_on_by)) ??
      (attributes.molight_state === "standby" ? "Standby" : "On");
  } else if (state === "off") {
    reason = TURNED_OFF_BY.get(String(attributes.turned_off_by)) ?? "Off";
  } else {
    return { line: "" };
  }
  const changed = timestamp(last_changed);
  if (changed === undefined) return { line: reason };
  const elapsed = Math.max(0, now - changed);
  return { line: `${reason} · ${timeAgo(elapsed)}`, refreshIn: MINUTE - (elapsed % MINUTE) };
}

function countdown(prefix: string, ms: number): Line {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  if (seconds < 60) {
    return {
      line: `${prefix} ${seconds} s`,
      refreshIn: seconds > 0 ? ms - (seconds - 1) * 1000 : undefined,
    };
  }
  const minutes = Math.ceil(seconds / 60);
  const left = minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  // "1 min" lasts one second: the seconds start at 59.
  const nextChange = Math.max((minutes - 1) * MINUTE, 59_000);
  return { line: `${prefix} ${left}`, refreshIn: ms - nextChange };
}

function timeAgo(elapsed: number): string {
  const minutes = Math.floor(elapsed / MINUTE);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / (24 * 60))}d ago`;
}

function clockTime(when: number, now: number, { hour12, timeZone }: ClockFormat) {
  const date = new Date(when);
  const time = date.toLocaleTimeString("en-US", {
    hour: hour12 ? "numeric" : "2-digit",
    minute: "2-digit",
    hourCycle: hour12 ? "h12" : "h23",
    timeZone,
  });
  const dayOf = (value: Date) => value.toLocaleDateString("en-US", { timeZone });
  if (dayOf(date) === dayOf(new Date(now))) return { day: "", time };
  return {
    day: date.toLocaleDateString("en-US", { weekday: "short", timeZone }),
    time,
    // The weekday goes at midnight, which is on a whole minute in every time zone.
    refreshIn: MINUTE - (now % MINUTE),
  };
}

function timestamp(value: unknown): number | undefined {
  const ms = typeof value === "string" ? Date.parse(value) : NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

/** The user's Home Assistant time settings, read as Home Assistant's own pages read them. */
export function clockFormat(
  locale: { language?: string; time_format?: string; time_zone?: string } | undefined,
  serverTimeZone?: string,
): ClockFormat {
  const format = locale?.time_format;
  const timeZone = locale?.time_zone === "server" ? serverTimeZone : undefined;
  if (format === "12" || format === "24") return { hour12: format === "12", timeZone };
  const language = format === "system" ? undefined : locale?.language;
  const tenPm = new Date(2023, 0, 1, 22).toLocaleTimeString(language);
  return { hour12: tenPm.includes("10"), timeZone };
}
