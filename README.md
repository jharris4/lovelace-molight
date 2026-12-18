# MoLight Cards

A dashboard row and a tile card feature for the lights of [MoLight](https://github.com/jharris4/molight), a custom integration for Home Assistant. They show what a light is doing, with a live countdown, or why it last turned on or off.

<img src="https://raw.githubusercontent.com/jharris4/lovelace-molight/main/images/entity-row.png" width="404" alt="An entities card with five lights. Kitchen: Off in 12 min, 80%, with a +30m button. Reading Lamp: Occupied until 7:55 PM, 40%, with a +30m button. String Lights: On until 11:30 PM, 100%. Hallway: Auto-on. Garden: On at 8:00 PM.">

**This is an early version.** It is an entity row and a tile card feature so far, and their wording and options can still change.

The row looks like Home Assistant's own light row: icon, name, toggle, and a tap for more info. It adds a second line and puts the brightness beside the toggle. The feature puts the same line under a [tile card](#in-a-tile-card).

## Install

You need Home Assistant 2026.1.0 or newer and MoLight 2.2.0 or newer. The schedule times, the lines for a light outside its schedule's window, "Auto-on" for a light whose own system turns it on, the reasons a light turned off and the button that adds time need the MoLight release after 2.2.0.

1. In Home Assistant, go to **Settings → Marketplace** and select **Add from link**. It asks you to connect GitHub if you have not yet.
2. Enter `https://github.com/jharris4/lovelace-molight` and select **Add**.
3. Open **MoLight Cards** in the list, select **Install**, and reload your browser.

The Marketplace replaced HACS in Home Assistant 2026.11. On an older version, open the menu at the top right of [HACS](https://hacs.xyz), choose **Custom repositories**, and add the same address with the type **Dashboard**. Then search for **MoLight Cards**, download it, and reload your browser.

Both add the dashboard resource for you. If your resources are in YAML, add it yourself:

```yaml
resources:
  - url: /local/community/lovelace-molight/molight.js?v=0.1.0
    type: module
```

After an update, change the `?v=` to the new version and run the `lovelace.reload_resources` action. Otherwise browsers can keep the old file for up to 31 days.

## In an entities card

Add the row to an entities card:

```yaml
type: entities
title: Lights
entities:
  - type: custom:molight-entity-row
    entity: light.kitchen
    extend: 30
  - type: custom:molight-entity-row
    entity: light.hallway
    info: reason
```

| Option | Values | Default |
|---|---|---|
| `info` | `status`: what the light is doing. `reason`: why it last turned on or off, and how long ago | `status` |
| `show_brightness` | `true` or `false`: the percentage beside the toggle | `true` |
| `extend` | Whole minutes, 1 to 1440: shows a button, such as "+30m", that keeps the light on this much longer | no button |

The button needs `info: status`. It shows in two cases:

- **While a timer is running**, so with a line such as "Off in 3 min", "Standby in 3 min" or "Turning off in 20 s". A click adds to the timer. During the warning before the light turns off, it cancels the warning and the timer runs for that long from now.
- **While the light says "Occupied"**, when no timer is running yet. A click keeps the light on at least that long from now, even if the room clears sooner, and the line shows until when, such as "Occupied until 4:10 PM". Another click adds to that time. On a light with no turn-off timeout, a click does nothing.

The usual row options work too, such as `name`, `icon` and `tap_action`.

The row also takes a light or a switch that is not MoLight's. It then has no second line, unless it is unavailable.

## In a tile card

A dashboard built from sections uses tile cards. There the line and the button are a feature of the card:

```yaml
type: tile
entity: light.kitchen
features:
  - type: custom:molight-card-feature
    extend: 30
```

<img src="https://raw.githubusercontent.com/jharris4/lovelace-molight/main/images/card-feature.png" width="404" alt="Six tile cards for lights, each with a line under the name. Kitchen, 80%: Off in 12 min, with a +30m button. Reading Lamp, 40%: Occupied until 7:55 PM, on two lines, with a +30m button. String Lights, 100%: On until 11:30 PM. Hallway, off: Auto-on. Garden, off: On at 8:00 PM. Bathroom, off: Too bright.">

In the card's editor it is **MoLight status** under **Features**, where its two options have a form. The editor offers it for a MoLight light only.

| Option | Values | Default |
|---|---|---|
| `info` | `status` or `reason`, as for the row | `status` |
| `extend` | Whole minutes, 1 to 1440, as for the row | no button |

The line and the button are the row's, with these differences:

- There is no `show_brightness`: the tile shows the brightness itself.
- In a narrow tile, a long line beside the button takes two lines.
- A light with nothing to say keeps an empty strip, so the card stays the same height. So does an unavailable light, as the tile already says "Unavailable".
- A tap on the line does what a tap on the tile does.

## What the words mean

### `info: status`

| Second line | Meaning |
|---|---|
| Occupied | Someone is there, so no timer is running |
| Occupied until 4:10 PM | Someone is there. Time was added with the button, so the light stays on at least until then, even if the room clears. If someone is still there at that time, it stays on |
| Off in 12 min | The light turns off when its timer finishes |
| Standby in 12 min | The light drops to its standby brightness when its timer finishes |
| Turning off in 20 s | The warning before the light turns off |
| Held on | Auto-off is held, by the Auto-off switch or a keep-on entity |
| On until 11:30 PM | The light's schedule has it on until then |
| On schedule | The light's schedule has it on, with no known end |
| Standby | The light is at its standby brightness |
| On at 8:00 PM | The light is off, and its schedule turns it on then |
| Auto-on | The light is off, and a sensor or a trigger can turn it on |
| Auto-on from 8:00 PM | The light is off, and a sensor or a trigger can turn it on only inside its schedule's window, which opens then |
| Outside schedule | The same, for a schedule that does not say when its window opens |
| Schedule unavailable | The light is off and nothing turns it on by itself, because MoLight cannot read its schedule |
| Too bright | The light is off and its illuminance sensor says the room is bright, so a sensor or a trigger does not turn it on. Also a light that going bright turned off, while going dark would still turn it back on |
| Unavailable | Home Assistant cannot reach the light |

There is no second line for a light that is on with no timer, or for one that is off and only turns on by hand.

You can always turn a light on yourself, whatever the line says. When a schedule and a bright room both keep a light off, the line is the schedule's. A light whose own system turns it on for occupancy, such as a Lutron dimmer in an occupancy group, says "Auto-on": its own system does not wait for MoLight's schedule or illuminance sensor. With "Its own system, then MoLight", the line says what MoLight does, and the light's own system may still turn it on.

### `info: reason`

| Second line | The light turned on or off because |
|---|---|
| Manual | Something other than MoLight changed it: a person, a voice assistant or another automation |
| Occupancy | Its occupancy sensor saw someone |
| Door | Its door opened |
| Trigger | One of its turn-on or turn-off triggers fired |
| Got dark, Got bright | Its illuminance sensor changed |
| Schedule started, Schedule ended | Its schedule changed |
| Timer finished | Its turn-off timer finished |
| False detection | The occupancy that turned it on was a false detection |
| Inner light | A virtual light that this one controls turned itself on or off |
| Restart | Home Assistant restarted |
| Turn-on failed | The real light rejected the turn-on |
| Real light removed | The real light was deleted or disabled |
| Standby | It is at its standby brightness |
| On, Off | MoLight gave no reason |

The time after the reason starts over when Home Assistant restarts.

## A tab of reasons

With [auto-entities](https://github.com/thomasloven/lovelace-auto-entities), one card lists every MoLight light, the most recent change first:

```yaml
type: custom:auto-entities
card:
  type: entities
  title: Why
filter:
  include:
    - domain: light
      integration: molight
      options:
        type: custom:molight-entity-row
        info: reason
sort:
  method: last_changed
  reverse: true
```

<img src="https://raw.githubusercontent.com/jharris4/lovelace-molight/main/images/entity-row-reason.png" width="404" alt="An entities card titled Why, with six lights. Hallway, off: Timer finished, 4 min ago. Reading Lamp, on: Occupancy, 12 min ago. Kitchen, on: Manual, 25 min ago. Bathroom, off: False detection, 38 min ago. String Lights, on: Schedule started, 1h ago. Garden, off: Schedule ended, 19h ago.">

## Development

`npm ci`, then:

- `npm run build` bundles `src/` into `dist/molight.js`, which is committed.
- `npm run check` checks the types and `npm test` runs the unit tests.
- `npm run test:browser` tests the built file in a temporary Home Assistant. It needs Docker.
- `npm run screenshots` takes this README's pictures again, the same way. Run it after a change to the look or wording of the row or the feature.

## License

[Apache-2.0](LICENSE.md)
