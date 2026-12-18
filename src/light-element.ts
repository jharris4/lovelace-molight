import type { HomeAssistant } from "custom-card-helpers";
import { LitElement, type PropertyDeclarations, type PropertyValues } from "lit";
import {
  clockFormat,
  extendButton,
  illuminanceSensor,
  rowText,
  type ExtendButton,
  type RowOptions,
  type RowText,
} from "./row-text.ts";

// What Home Assistant's own rows watch, besides the states, and the actions for the button.
const WATCHED: (keyof HomeAssistant)[] = [
  "connected",
  "config",
  "themes",
  "locale",
  "localize",
  "formatEntityName",
  "formatEntityState",
  "services",
];

/** Check the options that the row and the card feature share, and fill in what is left out. */
export function checkOptions(config: {
  info?: unknown;
  extend?: unknown;
}): Pick<RowOptions, "info" | "extend"> {
  const { info = "status", extend } = config;
  if (info !== "status" && info !== "reason") throw new Error("info must be status or reason");
  if (extend !== undefined) {
    if (typeof extend !== "number" || !Number.isInteger(extend) || extend < 1 || extend > 1440) {
      throw new Error("extend must be a whole number of minutes from 1 to 1440");
    }
    if (info === "reason") throw new Error("extend needs info: status, which shows the timer");
  }
  return { info, extend };
}

/**
 * What the row and the card feature share: the line and the button of one light, kept up to
 * date as its state changes and as time passes.
 */
export abstract class LightElement extends LitElement {
  static properties: PropertyDeclarations = {
    hass: { attribute: false },
  };

  declare hass?: HomeAssistant;
  protected _text?: RowText;
  protected _button?: ExtendButton;
  private _timer?: ReturnType<typeof setTimeout>;

  /** The light, undefined until the element knows which it is. */
  protected abstract get _entityId(): string | undefined;
  /** The options, undefined until the element has them. */
  protected abstract get _options(): RowOptions | undefined;

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this._refresh);
    this._refresh();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this._refresh);
    clearTimeout(this._timer);
  }

  // A phone stops timers while it sleeps, so the line also refreshes when the page is shown again.
  private _refresh = (): void => this.requestUpdate();

  protected shouldUpdate(changed: PropertyValues): boolean {
    const before = changed.get("hass") as HomeAssistant | undefined;
    const { hass, _entityId: entityId } = this;
    if (changed.size !== 1 || !before || !hass || !entityId) return true;
    // A new illuminance sensor comes with a new state of the light, so the current name will do.
    const entities = [entityId, illuminanceSensor(hass.states[entityId])];
    return (
      entities.some((id) => id !== undefined && before.states[id] !== hass.states[id]) ||
      WATCHED.some((key) => before[key] !== hass[key])
    );
  }

  protected willUpdate(_changed: PropertyValues): void {
    const { hass, _entityId: entityId, _options: options } = this;
    const entity = entityId && options ? hass?.states[entityId] : undefined;
    if (!hass || !options || !entity) {
      this._text = this._button = undefined;
      return;
    }
    const now = Date.now();
    const sensor = illuminanceSensor(entity);
    this._text = rowText(
      entity,
      options,
      now,
      clockFormat(hass.locale, hass.config?.time_zone),
      sensor && hass.states[sensor]?.state,
    );
    this._button = extendButton(entity, options, hass.services, now);
  }

  protected _extend = (event: Event): void => {
    // The click is the button's alone: the card around it must not open more info.
    event.stopPropagation();
    const { hass, _entityId: entityId, _options: options } = this;
    if (!hass || !entityId || !options) return;
    hass
      .callService(
        "molight",
        "extend_timer",
        { duration: { minutes: options.extend } },
        { entity_id: entityId },
      )
      .catch(() => {}); // Home Assistant has already shown the error.
  };

  protected updated(_changed: PropertyValues): void {
    clearTimeout(this._timer);
    const refreshIn = this._text?.refreshIn;
    if (refreshIn !== undefined && this.isConnected) {
      this._timer = setTimeout(this._refresh, refreshIn);
    }
  }
}
