# ha-room-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-room-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-room-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-room-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-room-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-room-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-room-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-room-card)](https://github.com/juju35/ha-room-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-room-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/images/icon.svg" alt="Room Cards" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-room-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

Compact Lovelace cards for Home Assistant, **room by room**: sensors, lights, plugs, environment readings, a whole room in one card, and an overview of every room. Add a card, pick a room, it finds the entities by itself.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-room-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Overview](#overview) | `custom:room-overview-card` | Every room at a glance: one tile per room, tap a room to unfold its sensors, lights and plugs. |
| [Room](#room) | `custom:room-card` | A whole room in one card: its lights, plugs, door, window and presence sensors and environment readings, one foldable section each. |
| [Room mini](#room-mini) | `custom:room-mini-card` | The same room on two lines: its status, readings, lights and plugs on, with a zoom to the full card. |
| [Sensors](#sensors) | `custom:room-sensors-card` | Door, window, opening and presence sensors of a room: what is open comes first, with how long it has been open. |
| [Sensors mini](#sensors-mini) | `custom:room-sensors-mini-card` | The same sensors on two lines, with a zoom to the full card. |
| [Lights](#lights) | `custom:room-lights-card` | Lights of a room: tap to toggle, drag to dim, turn everything off from the header. |
| [Lights mini](#lights-mini) | `custom:room-lights-mini-card` | The same lights on two lines: how many are on, a button to turn them all off, a zoom to the full card. |
| [Plugs](#plugs) | `custom:room-switch-card` | Smart plugs of a room with their power draw: what is on comes first, the most power-hungry first. |
| [Plugs mini](#plugs-mini) | `custom:room-switch-mini-card` | The same plugs on two lines: how many are on and their power draw, with a zoom to the full card. |
| [Environment](#environment) | `custom:room-environment-card` | Temperature, humidity, air quality, noise, light level and air pressure of a room, coloured by comfort. |
| [Environment mini](#environment-mini) | `custom:room-environment-mini-card` | The same readings on a single line, for a compact dashboard. |
| [Environment overview](#environment-overview) | `custom:room-environment-overview-card` | The indoor climate of every room at a glance; tap a room to unfold its readings. |

| Every room | Sensors | Lights | Plugs | Environment |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/overview-all.png" alt="Overview" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/sensors-open.png" alt="Sensors" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-on.png" alt="Lights" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-on.png" alt="Plugs" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-stuffy.png" alt="Environment" width="400"> |

All the cards share the same look (header with a status pill, compact tiles), a visual editor in the dashboard UI covering every option (lists and maps such as `entities`, `thresholds` and `rooms` in its folded **Advanced** section, as YAML), English, French, German, Spanish, Serbian (Cyrillic and Latin), Italian, Dutch, European Portuguese, Polish, Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek labels following the Home Assistant language, light and dark themes, and come in a single Marketplace install with no dependency.

## Features

### Overview

`custom:room-overview-card` — Every room at a glance: one tile per room, tap a room to unfold its sensors, lights and plugs.

- One compact tile per room, coloured by what matters most: *1 open* (orange), *Presence* (blue), otherwise *All closed* / *All quiet*. Set `hide_quiet: true` to hide *All quiet* in both the header and room tiles. Other statuses stay visible.
- Small chips on each tile for the lights that are on, the room's power draw (every power sensor of the room; `power: plugs` for the plugs on only), the **indicators** of the Room card: a lock unlocked or jammed, heating, cooling, covers open, playing, an appliance running ([#142](https://github.com/juju35/ha-room-card/issues/142)), your own ones per room (`rooms[].indicators`, [#195](https://github.com/juju35/ha-room-card/issues/195)), and presence, always last so that the others keep their place
- **Solar production** ([#197](https://github.com/juju35/ha-room-card/issues/197)) in a chip of its own, amber with a solar panel, on the room's tile and in the header: never added to the power draw, and neither are the solar forecasts and the installed power; `rooms[].power` and `rooms[].solar` pick a room's sensors by hand
- The room's **temperature and humidity** under its state, the mean of its ambient sensors as the Environment cards find them (appliance sensors left out), coloured when they need a look (`show_environment: false` to hide them)
- Set `individual_temperatures: true` to show each available temperature on the tile, wrapping as needed, and named sensor tiles in the expanded details. Humidity stays averaged. Use `rooms[].include` to assign a sensor to a room and `names` to label it. Requires `show_environment: true` (the default).
- **Tiles layout** (`layout: tiles`): larger room tiles, the size of Home Assistant's Tile card (40 px icon, name 14 px, state, readings and chips 12 px), easier to read and tap on a phone; two rooms per row on a phone or a narrow column (up to 560 px), one on a small phone (up to 340 px), `columns` elsewhere ([#146](https://github.com/juju35/ha-room-card/issues/146))
- **Floors**: `group_by: floor` groups the rooms under a heading per Home Assistant floor, by the floors' level (in Home Assistant's own order with `sort: ha`), the rooms with no floor last
- Header with the home status and totals: occupied rooms, lights on, plugs on, power drawn; on a narrow card (6 columns of a Sections view) the totals move to a line of their own under the title
- **Long press** a room's lights chip to set its lights (brightness, white, colours) in a popup at the top of the card
- **Tap** the lights chip of the header to turn every light the card counts off (`all_off_button`), and the plugs chip to turn every plug off once confirmed in a popup listing them (`plugs_off_button`, off by default: a plug may feed a camera or a network switch)
- **Tap** a room to unfold its details under its row: the Sensors, Lights and Plugs cards of that room — or its whole [Room card](#room) with `details: room`; the button over them, another tap on the room or a tap anywhere else folds them back; `names` renames entities there
- Automatic discovery: every area with door, window or presence sensors, lights, plugs, covers, climate entities or temperature / humidity readings becomes a room, with an icon picked from its name; so does every area listed under `rooms` ([#168](https://github.com/juju35/ha-room-card/issues/168))
- Same rules as the room cards: hidden entities are skipped, and so are light groups and the configuration and diagnostic entities of lights and plugs (door, window and presence sensors count whatever their category); light switches count as lights
- Only the rooms with something open, on, detected or unavailable show; the **detail** button (top right) shows every room, and back, as does a click anywhere else (`zoom: false`: every room, always, no button); `sort: state` lists the rooms needing attention first

#### Open a Room card in a subview

Set `navigation_path` directly on the room in the Overview card. Match the room by its Home Assistant **area ID** (`wohnzimmer` here). The optional `name` only changes the label. The Overview tile does not read `navigate`, `tap_action` or `action`. Without `navigation_path`, tapping the tile expands it in place.

Example for the **raw dashboard configuration** of a dashboard whose URL starts with `/dashboard-ubersicht`. If you already have a `views` list, add the subview to that list and put the Overview card in your existing main view.

```yaml
views:
  - title: Übersicht
    path: home
    cards:
      - type: custom:room-overview-card
        zoom: false
        rooms:
          - area: wohnzimmer
            name: Wohnzimmer
            icon: mdi:sofa
            navigation_path: /dashboard-ubersicht/wohnzimmer
  - title: Wohnzimmer
    path: wohnzimmer
    subview: true
    cards:
      - type: custom:room-card
        area: wohnzimmer
```

Replace the dashboard URL prefix with yours (for example `/lovelace`). The last part of the link must match the subview's `path`. In the visual editor, create a view, enable **Subview**, add the Room card there and copy the view's path from the address bar into the Overview room's `navigation_path`. Make sure the area has a supported entity so that its tile appears.

### Room

`custom:room-card` — A whole room in one card: its lights, plugs, door, window and presence sensors and environment readings, from its area ([#106](https://github.com/juju35/ha-room-card/issues/106)).

- Illustrated header showing the whole room over its furniture (`room_type`): a pendant lamp lit in the colour of the first light on, the window opening with any opening, a wall plug carrying current, someone walking in on a presence
- **Your own photo** of the room in the banner instead of the drawing (`picture`: a URL, a `/local/` path or `area` for the area's picture; `picture_night` by night, `picture_position` to frame it), and your own badge icon (`icon`) ([#131](https://github.com/juju35/ha-room-card/issues/131), [#132](https://github.com/juju35/ha-room-card/issues/132))
- **Shutters and heating in the picture**: the window's roller shutter at its position, and a radiator or a heat pump that comes alive while the room heats or cools ([#137](https://github.com/juju35/ha-room-card/issues/137)); `illustration_window: false` takes the window out of the picture for a room with none ([#140](https://github.com/juju35/ha-room-card/issues/140))
- **Garage door in the picture**: a garage with a `garage` cover or a `garage_door` sensor shows its door in place of the window, at its position, the drive outside when it is open; `illustration_opening` picks the opening drawn ([#193](https://github.com/juju35/ha-room-card/issues/193))
- Status pill by priority: *Lock jammed* (red), *1 open* (orange, a garage door known by its cover alone included) or a reading needing a look (*Too humid*), then *Occupied* (blue), *2 lights on*, otherwise *All quiet*; chips under the title for someone there, the lights on, the plugs on and the room's power draw (every power sensor of the room; `power: plugs` for the plugs on only). `hide_status` keeps the statuses you pick out of the header (*All quiet*, say, so a quiet room's header stays bare)
- The environment readings on a line under the header (temperature, humidity, CO₂…), coloured by comfort, the mean when the room has several sensors of a kind
- One section per kind — **Lights**, **Plugs**, **Sensors** — each one the matching room card as it is: the same tiles, **tap** to toggle, **drag** to dim, **hold** for details, its status pill with the *turn everything off* button
- **Tap** a section's header to fold or unfold it (chevron right folded, down unfolded); `collapsed` sets the sections folded at first, `sections` picks and orders them; a section with nothing to show is left out
- `include` adds entities from another room or without one, each going to the section of its kind (lights, plugs, door/window/presence sensors, readings, appliances); `exclude` leaves entities out of every section
- **Tiles layout** (`layout: tiles`) and `columns` apply to every section
- **Control sections** ([#114](https://github.com/juju35/ha-room-card/issues/114)) for what else the room holds, each shown only when the area has some: **Locks** ([#127](https://github.com/juju35/ha-room-card/issues/127): the drawn lock of the Smart Lock card for its model and state, lock / unlock at once, open the latch on a second tap within 3 s (unlock too with `confirm_unlock: true`); a lock that asks for a code opens its details), **Climate** (the set temperature with − / +, sent once the taps pause), **Covers** (open / stop / close, the position), **Media** (what plays, play / pause, power on), **Appliances** (the machine state of a washer, dishwasher, dryer, oven, coffee machine, hood or hob with its remaining time — found by its entity ID or the integration's own name for it, so a renamed Home Connect `operation_state` is still found; an appliance state listed in `include` goes here too) and **More** (`custom_entities`: a toggle for switches, lights, fans and input booleans, a button for scripts, scenes and buttons); a tap on a row's name opens its details
- **Indicators** after the readings and under the title: a lock unlocked or jammed, heating, cooling, covers open, a media player playing, an appliance running (its remaining time), only while it happens (`auto_indicators: false` leaves them out), then the `indicators` of the config — any entity, with its icon, colour, label and condition

### Room mini

`custom:room-mini-card` — The same room on two lines, for a compact dashboard; zoom in for the full card.

- The illustrated header with the room's status, then its readings and a pill for the lights on, the plugs on, someone there, the room's power draw and the [indicators](#room) (a lock unlocked, heating, covers open, playing, an appliance running, your own); each opens the details of the entity it stands for
- **Zoom** button (top right) switches the card to the full [Room card](#room) and back, as does a click anywhere else (`zoom: false` removes it)
- Same options as the Room card

### Sensors

`custom:room-sensors-card` — Door, window, opening and presence sensors of a room: what is open comes first, with how long it has been open. Smoke, carbon monoxide, gas and water leak detectors are left to [ha-safety-card](https://github.com/juju35/ha-safety-card).

- Header with an icon and a status pill coloured by the room state: *All closed* (green), *1 open* (orange); an opening sensor that is unavailable is no all-clear: *1 unavailable* (orange)
- Open sensors listed first, doors and windows before presence, with a blinking icon and how long they have been open
- Presence and motion sensors in blue (*Detected* / *Clear*), with a person icon next to the pill while someone is in the room; they are not alerts and never blink
- Icon picked from the sensor: sliding door, window, door, garage door, water drop, person, motion sensor
- Clean names: the `Sensor` / `Capteur` prefix, the area name and the trailing device-class word are removed (*Capteur Porte Fenêtre Cuisine Porte* → *Porte Fenêtre Cuisine*)
- **Tiles layout** (`layout: tiles`): one large tile per sensor, the size of Home Assistant's Tile card, easier to tap on a phone
- Show only the open or active sensors (`only_alerts`), or hide the whole card when everything is closed, reporting and nobody is there (`hide_when_clear`)
- Tap a sensor to open its details
- Automatic discovery from the area, or an explicit list with name and icon overrides; the icon set on the entity in Home Assistant (or a template's `icon`) replaces the door / window / presence one
- `include` also takes helpers and template entities: an `input_boolean` reads as an opening (on = open); a `sensor` with no unit (a template's text state, say) shows its state as it is, with an information icon unless the entity sets one, and never counts as open nor warns when unknown or unavailable. The visual editor offers these text sensors, not the measured values (power, energy, battery…); temperature, humidity and other readings stay on the Environment cards

### Sensors mini

`custom:room-sensors-mini-card` — Only what is open or detected, for a compact dashboard; zoom in for every sensor.

- Room badge coloured like the Sensors card, the title and the status (*1 open*, *1 unavailable*) on the first line
- On the second line, a tinted pill with its name for each open or detecting sensor (blinking unless `blink: false`); quiet sensors are hidden, so a quiet room is a single line
- **Zoom** button (top right) switches the card to the full [Sensors card](#sensors) — every sensor, with how long it has been open — and back, as does a click anywhere else (`zoom: false` removes it)
- Same discovery and options as the Sensors card: `hide_when_clear` (compact view only), `presence`, `blink`, `include` / `exclude`
- Tap a sensor to open its details

### Lights

`custom:room-lights-card` — Lights of a room: tap to toggle, drag to dim, turn everything off from the header.

- Header with an icon and a status pill: *All off*, or *2 on* with a power button that turns every light of the room off
- Illustrated header showing the room with its furniture and its lamps (`room_type`, guessed from the area): a floor lamp by the sofa, a bedside lamp, a light over the bathroom mirror, tubes in the garage… The first four lights, the ones on first, light them in their own colour, in front of the furniture; the room goes dim when everything is off
- Lights that are on listed first, tinted with their actual colour, brightness shown as a bar behind the tile
- **Tap** a light to toggle it, **drag** it sideways to set its brightness, **hold** it to open its details and history (the Home Assistant more-info dialog, its *History* tab included — no need to go through settings or the entity list); from the keyboard: Enter or Space toggles, Shift+Enter or the context-menu key opens the details, ← / → dim by 10 % (the light is set once, when the key is released or after a short pause)
- Lights and light switches: a `switch` whose name says it drives a light (*Lumière Canapé*, *Desk Lamp*) is picked up too
- Clean names: the `Lumière` / `Light` prefix and the area name are removed (*Lumière Canapé* → *Canapé*)
- Show only the lights that are on (`only_on`), or hide the whole card when everything is off (`hide_when_off`)
- Tap the title to open a dashboard (`navigation_path`)
- Automatic discovery from the area, or an explicit list with name and icon overrides (custom icon sets supported)
- **Tiles layout** (`layout: tiles`): one large tile per light, the size of Home Assistant's Tile card, easier to tap on a phone
- **Scenes** of the room under the lights, in a section folded until its title is tapped (folded back by a click anywhere else): one chip per scene, a tap activates it. Philips Hue scenes are found by their Hue room when they have no area of their own, and a dynamic Hue scene starts with its colours moving (`hue.activate_scene`); `show_scenes: false` hides them, `scenes` lists them by hand

### Lights mini

`custom:room-lights-mini-card` — The lights of a room on two lines, for a compact dashboard; zoom in to toggle and dim them.

- Room badge coloured like the Lights card, the title and the status on the first line: *All off*, or how many lights are on out of the total (*2/4 on*)
- The status doubles as a power button turning every light of the room off (`all_off_button`, on by default)
- On the second line, a pill tinted with its colour and showing its name for each light that is on, the icon alone for the others (`only_on` hides them)
- **Zoom** button (top right) switches the card to the full [Lights card](#lights) — tap to toggle, drag to dim, the scenes — and back, as does a click anywhere else (`zoom: false` removes it)
- Same discovery and options as the Lights card: `only_on`, `hide_when_off`, `include` / `exclude`, `navigation_path`
- Tap a light to open its details and history

### Plugs

`custom:room-switch-card` — Smart plugs of a room with their power draw: what is on comes first, the most power-hungry first.

- Header with an icon and a status pill: *All off*, or *3 on · 1.2 kW*
- Power draw of each plug, read from the power sensor of the same device, and the total in the header
- Plugs that are on listed first, the most power-hungry first
- **Tap** a plug to toggle it, **hold** it to open its details and history (the Home Assistant more-info dialog, its *History* tab included — no need to go through settings or the entity list; keyboard: Enter or Space, Shift+Enter or the context-menu key)
- Optional power button on the status pill to turn every plug of the room off (`all_off_button`, off by default: a plug may feed a camera or a network switch)
- Protect critical plugs (the router, a fridge): `locked` plugs, or every plug with `read_only`, keep their state and power draw but cannot be switched from the card — a tap opens their details, and the power button leaves them on (`locked` takes entity IDs, `{entity}` items or a single ID)
- Plugs found by device class `outlet`, or by a name that says so (*Prise Terrasse*, *Desk Plug*); switches driving a light are left to [room-lights-card](#lights)
- The SONOFF BASIC-ZB1GSP relay is found by its model, whatever its name ([#189](https://github.com/juju35/ha-room-card/issues/189)): its main switch and its power sensor, not its settings
- Clean names: the `Prise` / `Plug` prefix or suffix and the area name are removed (*Prise Machine à café* → *Machine à café*)
- **Groups** of plugs that go together ([#188](https://github.com/juju35/ha-room-card/issues/188)), from the `groups` option or from Home Assistant's `switch` groups: one tile with how many are on and their power draw together, a tap switches them all, a chevron unfolds them one by one; a `locked` plug of the group is never switched
- Show only the plugs that are on (`only_on`), or hide the whole card when everything is off (`hide_when_off`)
- Tap the title to open a dashboard (`navigation_path`)
- Automatic discovery from the area, or an explicit list with name, icon and power sensor overrides

### Plugs mini

`custom:room-switch-mini-card` — The plugs of a room on two lines, for a compact dashboard; zoom in to toggle them.

- Room badge coloured like the Plugs card, the title and the status on the first line: *All off*, or how many plugs are on out of the total and their power draw (*2/4 on · 1.2 kW*)
- With `all_off_button: true`, the status doubles as a power button turning every plug of the room off (off by default, like the Plugs card)
- On the second line, a pill with its name and power draw for each plug that is on (*Coffee Machine 1.2 kW*), the icon alone for the others (`only_on` hides them)
- **Zoom** button (top right) switches the card to the full [Plugs card](#plugs) and back, as does a click anywhere else (`zoom: false` removes it)
- Same discovery and options as the Plugs card: `only_on`, `hide_when_off`, `show_power`, `overload_power`, `include` / `exclude`, `locked` / `read_only`, `groups`, `navigation_path`
- A group of plugs is one pill, with how many are on and their power draw (*TV 2/4 · 120 W*)
- Tap a plug to open its details and history; a group of the `groups` option unfolds in the full card

### Environment

`custom:room-environment-card` — Temperature, humidity, air quality, noise, light level and air pressure of a room, coloured by comfort.

- Header with an icon and a status pill coloured by the reading that needs a look first: *Comfortable* (green), *Cool* (blue), *Ventilate*, *Too humid*, *Noisy* (orange), up to red past the alert thresholds, with `+N` when several readings are off
- One tile per reading, in a fixed order: temperature, humidity, CO₂, PM2.5, PM10, VOC, air quality index, noise, light level, air pressure
- Each tile shows the value as Home Assistant formats it, with a thin gauge underneath; a comfort word (*Dry*, *Moderate*, *Noisy*…) is added when the reading is off, and to the light level (*Dark*, *Dim*, *Bright*)
- Only what is outside the comfort range is tinted; cold readings are blue, the light level and the air pressure are information only and never alert
- Built-in comfort thresholds (WHO and common indoor guidelines), adjustable per kind with `thresholds`; °F and ppb sensors are handled
- Several sensors of the same kind in a room make **one reading: their mean** (three thermometers, one *Temperature* tile); unavailable and unknown sensors are left out of it and gathered in one muted *2 unavailable* tile (a chip on the mini card) listing them
- **Last night's noise**, in the rooms people sleep in with a noise sensor: one line after a quiet night (*31 dB on average, no peak*), unfolded after a restless one — the night by quarters of an hour, its three loudest peaks with their time and duration — with a limit of its own (45 dB). In the morning, the header says it too, unless a reading needs a look right now
- Show only the readings outside the comfort range (`only_alerts`)
- **Tiles layout** (`layout: tiles`): one large tile per sensor (no mean), the size of Home Assistant's Tile card, its background coloured by the reading — temperatures from dark blue (cold) to red (hot) by default, your own steps per kind with `color_thresholds`
- Tap a reading to open its details and history; tap the title to open a dashboard (`navigation_path`)
- Automatic discovery from the area, or an explicit list with name and icon overrides

### Environment mini

`custom:room-environment-mini-card` — The same readings on a single line, for a compact dashboard.

- Room badge coloured by the reading that needs a look first, the title and the status on the first line
- One chip per reading on the second line: icon and value, the unit kept small (*21,4°*, *640 ppm*); comfortable readings are plain, the others get a tinted pill
- Same discovery, thresholds, `only_alerts`, `include` / `exclude` and `navigation_path` as the Environment card; the chips wrap onto another line when the card is narrow or the room has many sensors
- The morning after a restless night, a chip with its loudest moment (*58 dB at 03:15*)
- Tap a reading to open its details and history
- **Zoom** button (top right) switches the card to the full [Environment card](#environment) — tiles, comfort words, gauges — and back, as does a click anywhere else (`zoom: false` removes it); zoomed in, every reading is shown, `only_alerts` only filtering the compact view

### Environment overview

`custom:room-environment-overview-card` — The indoor climate of every room at a glance; tap a room to unfold its readings.

- One tile per room with environment sensors, coloured by the reading that needs a look first: *Ventilate*, *Too humid*, *Poor air* (orange to red), *Cool* (blue), otherwise *Comfortable*
- On each tile: temperature, humidity and CO₂, plus any other reading outside the comfort range (PM2.5, noise…); same means and thresholds as the Environment card
- Header with the number of rooms to check and the home's average temperature and humidity
- **Tap** a room to unfold its Environment card under its row; the button over it, another tap on the room or a tap anywhere else folds it back
- Only the rooms needing a look show; the **detail** button (top right) shows every room, and back, as does a click anywhere else (`zoom: false`: every room, always, no button); `sort: state` lists them first; room order, names and icons with `rooms`, like the [Overview](#overview)
- Hide the whole card while every room is comfortable (`hide_when_clear`)
- **Noise view** (`view: noise`): every room with a noise sensor, its last 24 hours as a band (quiet, noisy, very noisy), its peaks of the last night and the noise now

## Supported integrations

The cards read the entities Home Assistant gives them, whatever the integration: any `binary_sensor`, `light`, `switch`, `sensor`, `lock` or `scene` set on an area (or on its device) is picked up. A few get more:

| Integration | What the cards add |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/images/hue.png" alt="" width="16"> [Philips Hue](https://www.home-assistant.io/integrations/hue/) | Lights card: the Hue scenes of the room, found by their Hue room (`group_name`) when they have no area; a dynamic scene starts with its colours moving (`hue.activate_scene`) |
| [IKEA TRÅDFRI](https://www.home-assistant.io/integrations/tradfri/) | Lights card: its lights, colours and brightness, as any `light` entity |
| [Zigbee2MQTT](https://www.home-assistant.io/integrations/mqtt/), [ZHA](https://www.home-assistant.io/integrations/zha/) | Plugs card: the SONOFF BASIC-ZB1GSP relay, found by its model, with its power draw |

## Prerequisites

- Home Assistant 2024.8 or later
- Areas set on the sensors, lights and plugs or on their devices, for the automatic discovery; otherwise list the entities by hand

## Installation

<!-- ha-marketplace:exclude-start -->
### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-room-card&category=plugin)

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-room-card` — Category: **Dashboard** (Lovelace)
3. Open **Room Cards** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you (`/local/community/ha-room-card/ha-room-card.js`); the single file provides every card.

### Manual

1. Download `ha-room-card.js` and the `ha-room-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-room-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-room-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

### Coming from room-sensors-card, room-lights-card or room-switch-card

Uninstall the old repository (and its resource) in **Settings → Marketplace**, then install this one: the card types are unchanged, so your dashboards keep working as they are.

## Configuration

### Common options

The Sensors, Lights, Plugs and Environment cards share these options; each card below lists its own.

| Option | Required | Default | Description |
|---|---|---|---|
| `area` | ✅* | — | Area ID; its entities are found automatically |
| `include` | ✅* | — | Entities added to the ones found in the area: from another room, without a room, or not recognised (a switch that is not named as a plug, say); each item is an entity ID or `{entity, name, icon}`. The visual editor offers the entities of the card's domains that it does not show yet; an item with a `name` or an `icon` keeps them when the list is changed there |
| `entities` | ✅* | — | Explicit list, replaces the discovery; each item is an entity ID or `{entity, name, icon}` (plus `power` on the Plugs card) |
| `title` | ❌ | Area name | Card title |
| `show_title` | ❌ | `true` | Show the title in the header (e.g. `false` under a section heading of your own) |
| `columns` | ❌ | `2` | Number of tile columns (1–4) |
| `fold` | ❌ | — | Folds the card on its header, with the button of the mini cards: `true` folded, `false` unfolded, `auto` unfolded when a reading is not good, or something is wrong. Not set, nothing folds. **YAML only** |
| `layout` | ❌ | `compact` | Sensors, Lights, Plugs, Environment and Overview cards: `tiles` for one large tile per entity (per room on the Overview card), the size of Home Assistant's Tile card (56 px high, 40 px icon), easier to tap on a phone; on a mini card it shapes the zoomed-in view |
| `exclude` | ❌ | — | Entities left out of the automatic discovery; the visual editor only offers the ones the card finds in the chosen room |
| `names` | ❌ | — | Rename entities on the card: a map of entity ID to the label to show (`names: {binary_sensor.front_door: "Front door"}`). The visual editor lists each entity the card shows with a text field (**Entity names** section); an empty field keeps the entity's own name. An inline `name` on an `include` / `entities` item takes precedence |
| `navigation_path` | ❌ | — | Dashboard opened when tapping the title, e.g. `/light` |
| `only_on` | ❌ | `false` | Lights and Plugs cards: show only what is on (and unavailable entities) |
| `hide_when_off` | ❌ | `false` | Lights and Plugs cards: hide the whole card when everything is off. An unavailable entity keeps it on the page, with *1 unavailable* in the header |
| `all_off_button` | ❌ | Lights `true`, Plugs `false` | Lights and Plugs cards: the status pill turns everything of the card off when tapped (off by default on Plugs: a plug may feed a camera or a network switch) |
| `illustration` | ❌ | `true` | Animated illustrated header (90 px, also on the mini cards): the title and status on the left, a picture of the card's theme drawn from its entities on the right, fading in after the text, over a 10 px floor strip. `false` keeps the classic header |
| `animations` | ❌ | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | ❌ | `auto` | `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `room_type` | ❌ | `auto` | Every card but the Overview, whose picture is the house: the room of the picture (wall, floor: tiles, deck, lawn, concrete or parquet, furniture, and the lamps on the Lights card) — `living`, `bedroom`, `kids`, `kitchen`, `dining`, `bathroom`, `toilets`, `hallway`, `entry`, `office`, `laundry`, `loggia`, `garage`, `nursery`, `teen`, `guest`, `cinema`, `gym`, `games`, `workshop`, `cellar`, `attic`, `veranda`, `terrace`, `garden`, `pool`, or `none` for a neutral room; `auto` guesses it from the area's name or icon. |
| `language` | ❌ | Auto | Force language: `en`, `fr`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from HA settings); also on the Overview card |

\* `area`, `include` or `entities` is required.

### Overview

Minimal:

```yaml
type: custom:room-overview-card
```

Full options:

```yaml
type: custom:room-overview-card
title: Home
columns: 3
layout: compact
sort: name
group_by: floor
presence: true
zoom: true
all_off_button: true
plugs_off_button: false
show_environment: true
auto_indicators: true
power: all
details: cards
names:
  light.living_room_ceiling: Ceiling
exclude_areas:
  - garage
exclude:
  - light.living_room_camera_floodlight
rooms:
  - area: living_room
    indicators:
      - entity: media_player.tv
        icon: mdi:television-ambient-light
        color: green
  - area: kitchen
    power:
      - sensor.kitchen_circuit_power
  - area: terrace
    solar: sensor.solar_production
  - area: bedroom_1
    name: Bedroom
    icon: mdi:bed-king-outline
  - area: office
    navigation_path: /dashboard-home/office
  - area: garden
    include:
      - binary_sensor.gate
```

#### Options reference

| Option | Required | Default | Description |
|---|---|---|---|
| `title` | ❌ | `Home` | Card title |
| `show_title` | ❌ | `true` | Show the title in the header (e.g. `false` under a section heading of your own) |
| `columns` | ❌ | `3` | Number of room columns (1–6); on a card of 340 px or less at most 2, and 1 at 260 px or less (6 columns of a Sections view on a phone) |
| `sort` | ❌ | `name` | `name`, `state` to list the rooms needing attention first (open, unavailable sensor, presence, something on), or `ha` to follow Home Assistant's own order of the areas and, with `group_by: floor`, of the floors (Settings → Areas, labels & zones → Reorder) |
| `group_by` | ❌ | `none` | `floor`: the rooms grouped under a heading per Home Assistant floor (Settings → Areas, labels & zones → Floors), by their level (in Home Assistant's own order with `sort: ha`), the rooms with no floor under *Other rooms* |
| `show_environment` | ❌ | `true` | The room's mean temperature and humidity under its state, coloured when they need a look |
| `light_navigation_path` | ❌ | — | Dashboard opened by a tap on a light instead of toggling it, e.g. `/lights/living` for a view with a detailed light card: one path for every light, or a map of entity ID to path (YAML only), a light left out of the map still toggling. The tile's icon (or Space from the keyboard) still switches the light, a drag still dims it and a hold opens its details ([#178](https://github.com/juju35/ha-room-card/issues/178)) |
| `auto_indicators` | ❌ | `true` | The Room card's indicators among the tile's chips: a lock unlocked or jammed, heating, cooling, covers open, playing, an appliance running |
| `power` | ❌ | `all` | `all`: the room's power draw is the sum of every power sensor of the room, in a chip of its own on the tile and in the header — a sensor whose *Upstream device* in the Energy dashboard is measured in the same room is already in that figure and is not counted twice; leave others out with `exclude`, or pick the room's sensors by hand with `rooms[].power`; the solar production has its own chip and the forecasts count nowhere ([how they are told apart](#solar-production)); `plugs`: the plugs on only, as before 2.11 |
| `details` | ❌ | `cards` | What a tap on a room unfolds: `cards` (its Sensors, Lights and Plugs cards) or `room` (its [Room card](#room), every section); a room with none of the three (covers, climate or readings only) always unfolds its Room card, which gets every `include` item of the room |
| `names` | ❌ | — | Rename entities in the room details (`names: {light.kitchen: "Ceiling"}`), as on the room cards; also in the plugs confirmation. YAML only |
| `presence` | ❌ | `true` | Include the presence and motion sensors, camera detections included (pets never, vehicles only in outdoor rooms) |
| `zoom` | ❌ | `true` | Show only the rooms with something open, on or detected, with a detail button showing every room; `false` shows every room, always |
| `illustration` | ❌ | `true` | Illustrated header: a cutaway house whose four rooms show the state of the home's rooms needing a look (someone there, light on, open); `false` keeps the classic header |
| `animations` | ❌ | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | ❌ | `auto` | `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `all_off_button` | ❌ | `true` | Tapping the lights chip of the header turns every light the card counts off |
| `plugs_off_button` | ❌ | `false` | Tapping the plugs chip of the header opens a confirmation listing every plug the card counts that is on, and turns them off on OK (Cancel, Escape or a tap outside do nothing); the Plugs card of the room details gets its turn-everything-off pill too, behind the same confirmation. Off by default: a plug may feed a camera or a network switch, leave those out with `exclude` |
| `locked` | ❌ | — | Plugs the plugs chip of the header never turns off (the router, a fridge), also `locked` in the Plugs card of the room details: their state and power draw still count. YAML only ([#170](https://github.com/juju35/ha-room-card/issues/170)) |
| `exclude_areas` | ❌ | — | Rooms left out; the visual editor only offers the rooms the card finds |
| `exclude` | ❌ | — | Entities left out of the tiles, the totals and the room details (power sensors included); the visual editor only offers the entities the card counts in the rooms it shows |
| `rooms` | ❌ | — | Room order and overrides, see below; the other rooms follow |
| `language` | ❌ | Auto | Force language: `en`, `fr`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from HA settings) |

**Room options**

| Option | Description |
|---|---|
| `area` | Area ID of the room |
| `name` | Room name; defaults to the area name |
| `icon` | Room icon; defaults to the area icon, or one picked from the name |
| `picture` | A photo of the room in the tile's round badge, in place of the icon (ringed in the colour of the room's state): a URL or a `/local/` path, or `area` for the area's own picture ([#131](https://github.com/juju35/ha-room-card/issues/131)) |
| `navigation_path` | Dashboard opened on tap instead of the details, e.g. `/dashboard-home/office` |
| `power` | The room's consumption sensors, picked by hand: an entity ID or a list, from any room; nothing else counts in its power draw. YAML only ([#197](https://github.com/juju35/ha-room-card/issues/197)) |
| `solar` | The room's solar production sensors, picked by hand: an entity ID or a list, from any room; `false` for none. YAML only |
| `indicators` | Your own indicators on the room's tile, after the automatic ones, with the options of the [Room card's](#room) `indicators` (`{entity, icon, color, label, state, state_not, above, below, show_state}`); shown with `auto_indicators: false` too. YAML only ([#195](https://github.com/juju35/ha-room-card/issues/195)) |
| `outdoor` | Outdoor room (camera vehicle detections count); defaults to a guess from the area name |
| `include` | Entities added to the room: from another room, without one, or not recognised (a template gate with no area nor device class, say); each item is an entity ID or `{entity, name, icon}`. They count in this room only, in its tile, the totals and its details, sorted by domain whatever their device class: a `binary_sensor` is an opening (a presence one, with a presence or motion class, unless `presence: false`), a `light` a light, a `switch` a light when named as one and a plug otherwise, a power `sensor` counts in the room's power draw; other domains (a `cover`, a `climate`, a temperature `sensor`…) are not counted on the tile, but still make the room show and reach its Room card in the details. YAML only |

### Room

Minimal:

```yaml
type: custom:room-card
area: kitchen
```

Full options:

```yaml
type: custom:room-card
area: kitchen
title: Kitchen
icon: mdi:stove
picture: /local/rooms/kitchen.jpg
picture_position: center 30%
navigation_path: /kitchen
columns: 2
layout: compact
show_environment: true
confirm_unlock: true
sections: [lights, plugs, sensors, locks, climate, covers, media, appliances, custom]
collapsed: [sensors]
custom_entities:
  - input_boolean.guest_mode
  - script.coffee
indicators:
  - entity: binary_sensor.kitchen_smoke
    icon: mdi:smoke-detector-variant
    color: red
  - entity: sensor.dishwasher_status
    state: [programmed, running]
    show_state: true
room_type: kitchen
include:
  - light.dining_pendant
  - binary_sensor.back_door
exclude:
  - switch.fridge_plug
```

#### Options reference

In addition to the [common options](#common-options) (`area`, `include`, `title`, `show_title`, `columns`, `layout`, `exclude`, `names`, `navigation_path`, `illustration`, `illustration_theme`, `room_type`, `language`):

| Option | Required | Default | Description |
|---|---|---|---|
| `icon` | ❌ | Area icon | The room's badge in the header, whatever `area` says — handy for a card built with `include` and no `area` ([#132](https://github.com/juju35/ha-room-card/issues/132)); an alert (open door or window, a reading needing a look, a lock jammed) still shows its own icon |
| `picture` | ❌ | — | A photo of the room in the banner, in place of the drawn scene: a URL or a `/local/` path, or `area` for the picture Home Assistant keeps for the area (**Settings → Areas**). A scrim behind the title and the status pill keeps them readable on any photo; without it nothing changes ([#131](https://github.com/juju35/ha-room-card/issues/131)) |
| `picture_night` | ❌ | — | A second photo used at night (same rule as `illustration_theme`: a dark Home Assistant theme, or `illustration_theme: night`) (YAML only) |
| `picture_position` | ❌ | `center` | Which part of a wide photo shows in the 90 px banner, as a CSS `background-position` (`center 30%`, `left top`…) (YAML only) |
| `illustration_cover` | ❌ | — | The cover drawn as the window's roller shutter in the banner. By default the banner shows the mean position of the room's shutters, blinds, shades and curtains (not a garage door, a gate or an awning), and the cover picked here (a `cover.` entity) falls back to them when it is missing, unavailable or not a cover; its heating or cooling comes from the room's climate entity (a split unit for an air conditioner or a heat pump, a radiator otherwise). Like the window and the plug, the shutter and the heating follow the sections: one left out of `sections` leaves the picture ([#137](https://github.com/juju35/ha-room-card/issues/137)) (YAML only) |
| `illustration_window` | ❌ | `true` | The window in the banner; `false` for a room with no window (an entrance hall, say) leaves out the window, its contact, its breeze and its roller shutter (`illustration_cover` then draws nothing), the lamp, the plug, the heating and the motion detector still there ([#140](https://github.com/juju35/ha-room-card/issues/140)) |
| `illustration_opening` | ❌ | `auto` | The opening in the banner: `window`, `garage_door` or `none`. `auto` draws the garage door in a garage or a workshop (`room_type`, set or guessed) that has a cover of class `garage` or a `garage_door` sensor, the window otherwise. The door follows the cover's position (the one picked by `illustration_cover`, else the most open), or the sensor (open or closed) without a cover. `illustration_window: false` draws neither, unless this option is `garage_door` ([#193](https://github.com/juju35/ha-room-card/issues/193)) |
| `sections` | ❌ | all | The sections shown, in this order: `lights`, `plugs`, `sensors`, `locks`, `climate`, `covers`, `media`, `appliances`, `custom`; a section with nothing to show is left out |
| `section_titles` | ❌ | — | Rename sections: a map of section key to its title (`section_titles: {sensors: Openings, lights: Lighting}`); a section left out keeps its own name (YAML only, [#115](https://github.com/juju35/ha-room-card/issues/115)) |
| `collapsed` | ❌ | — | Sections folded at first (`[plugs, sensors]`, say); a tap on a section's header unfolds it, and the card comes back as configured when it leaves the page |
| `show_environment` | ❌ | `true` | The environment readings under the header |
| `presence` | ❌ | `true` | Sensors section: presence and motion sensors (YAML only) |
| `power` | ❌ | `all` | `all`: the room's power draw is the sum of every power sensor of the room, whether a plug or a meter on its own, counted as on the [Overview](#overview) (a sensor whose *Upstream device* in the Energy dashboard is measured in the same room is not counted twice), in a chip of its own from 1 W; add a sensor with `include`, leave one out with `exclude`; `plugs`: the plugs on only, as before 2.17 ([#176](https://github.com/juju35/ha-room-card/issues/176)); or the consumption sensors picked by hand, as a list (YAML only) |
| `solar` | ❌ | Auto | The solar production sensors, in a chip of their own, never in the power draw: found by themselves ([how](#solar-production)), or an entity ID or a list; `false` for none (YAML only, [#197](https://github.com/juju35/ha-room-card/issues/197)) |
| `custom_entities` | ❌ | — | Entities of the **More** section, each an entity ID or `{entity, name, icon}`: a toggle for `switch`, `light`, `fan`, `input_boolean`, `automation`, a button for `script`, `scene`, `button`, the state otherwise (YAML only) |
| `thresholds` | ❌ | See [Thresholds](#thresholds) | Comfort limits of the readings per kind, in the sensor's unit, for the status and the colours too, as on the [Environment card](#environment) ([#208](https://github.com/juju35/ha-room-card/issues/208)) |
| `hide_status` | ❌ | — | Statuses left out of the header, the pill showing only for the others: `quiet` (*All quiet*), `lights_on`, `occupied`, `open` (a door or window open, a sensor unavailable), `too_cold`, `too_hot`, `too_dry`, `too_humid`, `high_co2` (*Ventilate*), `poor_air`, `noisy`; e.g. `hide_status: [quiet]`. An alert (a jammed lock, a reading at alert level) always shows; the badge's colour and tooltip still follow the status |
| `auto_indicators` | ❌ | `true` | Indicators found in the room: a lock unlocked or jammed, heating, cooling, covers open, playing, an appliance running |
| `confirm_unlock` | ❌ | `false` | Locks section: unlock on a second tap within 3 s, as opening the latch always does |
| `locked` | ❌ | — | Plugs that cannot be switched from the card, their state and power draw still shown, as on the [Plugs card](#plugs); one listed in `custom_entities` shows its state in the More section, with no toggle (YAML only, [#170](https://github.com/juju35/ha-room-card/issues/170)) |
| `read_only` | ❌ | `false` | Plugs section: no plug can be switched from the card (YAML only) |
| `groups` | ❌ | — | Plugs section: plugs shown and switched as one, as on the [Plugs card](#groups-of-plugs) (YAML only, [#188](https://github.com/juju35/ha-room-card/issues/188)) |
| `show_members` | ❌ | `true` | Plugs section: the chevron unfolding the plugs of each group (YAML only) |
| `indicators` | ❌ | — | Your own indicators, each `{entity, icon, color, label, state, state_not, above, below, show_state}`: shown while the entity is active (on, open, playing, heat… — or while `state` / `state_not` / `above` / `below` say so), coloured `red`, `orange`, `yellow`, `green`, `blue`, `purple`, `grey` or any CSS colour, with its state as text when `show_state: true` (YAML only) |

`include` items go to the section of their kind: a `light`, or a `switch` named like a light, to Lights; any other `switch` to Plugs; a `binary_sensor` or an `input_boolean` to Sensors; a `sensor` reading (temperature, humidity…) to the environment line, a power `sensor` counts in the room's power draw, without a tile; any other `sensor` (a template's text state, say) to Sensors, which shows its state as it is (the visual editor offers the readings and the sensors with no unit); a `lock` to Locks, a `climate` to Climate, a `cover` to Covers, a `media_player` to Media. Each section follows the options of its own card at their defaults (the Lights pill turns the lights off, the Plugs pill does not).

### Room mini

Same options as the [Room card](#room), plus:

| Option | Required | Default | Description |
|---|---|---|---|
| `zoom` | ❌ | `true` | Zoom button switching to the full Room card and back |

```yaml
type: custom:room-mini-card
area: kitchen
```

### Sensors

Minimal:

```yaml
type: custom:room-sensors-card
area: living_room
```

Full options:

```yaml
type: custom:room-sensors-card
area: living_room
title: Living room
columns: 2
layout: compact
only_alerts: false
hide_when_clear: false
presence: true
blink: true
exclude:
  - binary_sensor.living_room_tv_cabinet
```

#### Tiles layout

On a phone, `layout: tiles` gives each sensor a large tile, the size of Home Assistant's Tile card, two per row — open sensors first, with how long they have been open, as in the compact layout. On the Sensors mini card it shapes the zoomed-in view.

```yaml
type: custom:room-sensors-card
area: living_room
layout: tiles
columns: 2
```

#### Alerts only

Shows only what is open or detecting someone, and hides the card when the room is idle:

```yaml
type: custom:room-sensors-card
area: living_room
only_alerts: true
hide_when_clear: true
```

#### Options reference

In addition to the [common options](#common-options):

| Option | Required | Default | Description |
|---|---|---|---|
| `only_alerts` | ❌ | `false` | Show only the open, active (presence detected) or unavailable sensors |
| `hide_when_clear` | ❌ | `false` | Hide the whole card when everything is closed and reporting and no presence is detected (never while an opening sensor is unavailable) |
| `presence` | ❌ | `true` | Include the presence and motion sensors of the area |
| `outdoor` | ❌ | from the area name | Outdoor room: camera vehicle detections are shown too (see the rules above). The visual editor shows the guess from the area name while the option is unset, and only writes it when changed |
| `blink` | ❌ | `true` | Blink the icon of open sensors (also stops when the system asks for reduced motion) |

### Sensors mini

Same options as the [Sensors card](#sensors) except `only_alerts` (the compact view always hides quiet sensors), plus `zoom`; `columns` only shapes the zoomed-in view:

```yaml
type: custom:room-sensors-mini-card
area: living_room
hide_when_clear: true
zoom: true
```

| Option | Required | Default | Description |
|---|---|---|---|
| `zoom` | ❌ | `true` | Zoom button switching to the full Sensors card and back |

### Lights

Minimal:

```yaml
type: custom:room-lights-card
area: living_room
```

Full options:

```yaml
type: custom:room-lights-card
area: living_room
title: Living room
navigation_path: /light
columns: 2
layout: compact
only_on: false
hide_when_off: false
show_brightness: true
all_off_button: true
show_scenes: true
exclude:
  - light.living_room_camera_floodlight
```

#### Tiles layout

On a phone, `layout: tiles` gives each light a large tile, the size of Home Assistant's Tile card, two per row — tap to toggle, drag to dim, hold for the details, as in the compact layout. The same option exists on the Plugs and Sensors cards.

```yaml
type: custom:room-lights-card
area: living_room
layout: tiles
columns: 2
```

#### Scenes

The scenes of the area show under the lights, folded until the *Scenes* title is tapped; a Philips Hue scene with no area joins the room its Hue room is named after, and a dynamic one keeps its colours moving:

| Light theme | Dark theme |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-scenes.png" alt="Scenes" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-scenes-dark.png" alt="Scenes dark" width="400"> |

To pick them by hand (and rename them):

```yaml
type: custom:room-lights-card
area: living_room
scenes:
  - scene.living_room_reading
  - entity: scene.living_room_movie
    name: Movie
    icon: mdi:movie-open
```

#### Open a light's own dashboard

A tap on a light opens a view of yours, for example one with a detailed light card; its icon still switches it. The same option works on the Room card:

```yaml
type: custom:room-card
area: living_room
light_navigation_path:
  light.living_room_ceiling: /lights/ceiling
  light.living_room_lamp: /lights/lamp
```

#### Explicit lights

```yaml
type: custom:room-lights-card
title: Living room
entities:
  - entity: light.kitchen
    icon: phu:ikea-jakobsbyn
  - entity: light.living_room
    icon: phu:ikea-jakobsbyn
  - entity: switch.sofa_lamp
    name: Sofa
  - entity: light.night_light
    name: Night light
    icon: mdi:lightbulb-night
```

#### Options reference

In addition to the [common options](#common-options):

| Option | Required | Default | Description |
|---|---|---|---|
| `show_brightness` | ❌ | `true` | Brightness bar and drag-to-dim on dimmable lights |
| `light_navigation_path` | ❌ | — | Dashboard opened by a tap on a light instead of toggling it, e.g. `/lights/living` for a view with a detailed light card: one path for every light, or a map of entity ID to path (YAML only), a light left out of the map still toggling. The tile's icon (or Space from the keyboard) still switches the light, a drag still dims it and a hold opens its details ([#178](https://github.com/juju35/ha-room-card/issues/178)) |
| `show_scenes` | ❌ | `true` | Scenes of the room under the lights (Philips Hue scenes of the Hue room included) |
| `scenes` | ❌ | — | Scenes to show instead of the room's: scene IDs, or `{entity, name, icon}` |

### Lights mini

Same options as the [Lights card](#lights), `all_off_button` included (the power button on the status), plus:

| Option | Required | Default | Description |
|---|---|---|---|
| `zoom` | ❌ | `true` | Zoom button switching to the full Lights card and back (`columns`, `show_brightness` and the scenes only shape that view) |

For example, a living room showing only the lights that are on, the title opening the lights dashboard:

```yaml
type: custom:room-lights-mini-card
area: living_room
navigation_path: /light
only_on: true
```

### Plugs

Minimal:

```yaml
type: custom:room-switch-card
area: living_room
```

Full options:

```yaml
type: custom:room-switch-card
area: living_room
title: Living room
navigation_path: /energy
columns: 2
layout: compact
only_on: false
hide_when_off: false
show_power: true
all_off_button: false
read_only: false
locked:
  - switch.living_room_router
exclude:
  - switch.living_room_fan
```

#### Explicit plugs

```yaml
type: custom:room-switch-card
title: Living room
entities:
  - entity: switch.microwave
    icon: mdi:microwave
  - entity: switch.tv
    name: TV
    power: sensor.tv_power
  - switch.coffee_machine_plug
```

#### Groups of plugs

```yaml
type: custom:room-switch-card
area: living_room
groups:
  - name: TV
    icon: mdi:television
    entities:
      - switch.tv_plug
      - switch.set_top_box_plug
      - switch.home_cinema_plug
  - entity: switch.desk_group   # a Home Assistant switch group, renamed
    name: Desk
locked:
  - switch.set_top_box_plug
```

A Home Assistant `switch` group (Settings → Helpers → Group) of the area is found by itself when its name says it is a plug or when all its members are plugs; add any other one with `include`, or list it under `groups` to change its name or icon.

A tap turns the group off as soon as one of its plugs is on, and on when they are all off. The members are switched one by one, never through the Home Assistant group, so that `locked` plugs stay as they are. A plug of a group has no tile of its own outside it, and counts once in the header, whatever the groups it is in.

#### Options reference

In addition to the [common options](#common-options):

| Option | Required | Default | Description |
|---|---|---|---|
| `groups` | ❌ | — | Plugs shown and switched as one: a list of `{name, icon, entities}`, each entity an ID or `{entity, name, icon, power}` from any room, or `{entity, name, icon}` for a Home Assistant `switch` group (YAML only, [#188](https://github.com/juju35/ha-room-card/issues/188)) |
| `show_members` | ❌ | `true` | The chevron unfolding the plugs of each group; `false` keeps the group's tile alone |
| `show_power` | ❌ | `true` | Power draw of each plug and total in the header |
| `overload_power` | ❌ | `3000` | Total power of the plugs (W) from which the header warns of an overload; `0` never warns |
| `locked` | ❌ | — | Plugs that cannot be switched from the card (the router, a fridge, a camera): they keep their state and power draw, show a lock, a tap opens their details like a hold, and the `all_off_button` pill leaves them on ([#170](https://github.com/juju35/ha-room-card/issues/170)); a Home Assistant group listed here locks all its members |
| `read_only` | ❌ | `false` | Every plug of the card is `locked`: the card only shows their state and power draw |

From `overload_power` (3 kW by default) drawn by the plugs together, the header icon turns amber and the illustration's electrical panel shows an overload.

### Plugs mini

Same options as the [Plugs card](#plugs), `show_power` included (the total in the status, each plug's draw on its chip), plus:

| Option | Required | Default | Description |
|---|---|---|---|
| `zoom` | ❌ | `true` | Zoom button switching to the full Plugs card and back (`columns` only shapes that view) |

For example, with the power button on the status, leaving out the router plug:

```yaml
type: custom:room-switch-mini-card
area: living_room
all_off_button: true
exclude:
  - switch.living_room_router
```

### Environment

Minimal:

```yaml
type: custom:room-environment-card
area: living_room
```

Full options:

```yaml
type: custom:room-environment-card
area: living_room
title: Living room
navigation_path: /dashboard-home/living-room
columns: 2
layout: compact
only_alerts: false
show_gauge: true
show_history: true
thresholds:
  temperature: [17, 19, 24, 27]
  co2: [800, 1200]
exclude:
  - sensor.living_room_tv_temperature
```

#### Thresholds

Each kind has four limits — alert low, warning low, warning high, alert high — or two (warning, alert) for the kinds that only go wrong upwards. Set your own under `thresholds`, in the unit of the sensor; `null` leaves a side out.

| Kind | Key | Device class | Default | Below / between / above |
|---|---|---|---|---|
| Temperature | `temperature` | `temperature` | `[16, 18, 25, 28]` °C | Cold · Cool · Comfortable · Warm · Hot |
| Humidity | `humidity` | `humidity` | `[25, 35, 60, 70]` % | Very dry · Dry · Comfortable · Humid · Very humid |
| CO₂ | `co2` | `carbon_dioxide` | `[1000, 1500]` ppm | Good · Moderate · Poor |
| PM2.5 | `pm25` | `pm25` | `[15, 35]` µg/m³ | Good · Moderate · Poor |
| PM10 | `pm10` | `pm10` | `[45, 100]` µg/m³ | Good · Moderate · Poor |
| VOC | `voc` | `volatile_organic_compounds`, `volatile_organic_compounds_parts` | `[300, 1000]` µg/m³ (`[220, 660]` ppb) | Good · Moderate · Poor |
| Air quality index | `aqi` | `aqi` | `[100, 150]` | Good · Moderate · Poor |
| Noise | `noise` | `sound_pressure` | `[70, 85]` dB | Quiet · Noisy · Very noisy |
| Light level | — | `illuminance` | 10 and 200 lx | Dark · Dim · Bright (information only) |
| Air pressure | `pressure` | `atmospheric_pressure`, `pressure` (only between 800 and 1100 hPa) | none | information only, unless you set `thresholds` |

A temperature sensor in °F gets the default limits converted; a cool room (warning low band) is information, not a warning.

**Outdoor areas.** In an area whose name says it is outside (*Terrasse*, *Loggia*, *Jardin*, *Balcon*, *Patio*, *Extérieur*, *Terrace*, *Garden*, *Balcony*, *Outdoor*…), temperature, humidity and noise are information only — the weather and the street, not a comfort issue: they never tint the card nor make the room one to check. Set `thresholds` for them (on the card, or per room on the overview) to bring the levels back.

**Wet rooms.** In a room whose name says it is a bathroom, a shower room or a laundry (*Salle de bain*, *Salle d'eau*, *Douche*, *Buanderie*, *Bathroom*, *Shower*, *Laundry*), humidity defaults to `[25, 35, 70, 80]`: 61 % after a shower is fine there. Your own `humidity` thresholds always win.

#### Tiles and colours

`layout: tiles` shows one large tile per sensor — the sensor's own reading, not a mean — named after the sensor (the room's name left out), its background coloured by the reading. Listed with `entities`, it gathers the temperature probes of the whole house in one card:

```yaml
type: custom:room-environment-card
title: Temperatures
layout: tiles
columns: 2
show_gauge: false
entities:
  - sensor.living_room_temperature
  - sensor.bedroom_temperature
  - sensor.kitchen_temperature
  - sensor.attic_temperature
```

By default, temperatures are coloured in °C (a °F sensor is converted): dark blue under 16, light blue under 19, green under 23, yellow under 26, red above. `color_thresholds` sets your own steps, read in order, in the sensor's unit: the first step whose `below` is above the value gives the colour, a last step without `below` takes the rest. A bare list applies to the temperature; a map sets any kind (`temperature`, `humidity`, `co2`, `pm25`, `pm10`, `voc`, `aqi`, `noise`, `pressure`). It works in the compact layout too; `color_thresholds: false` turns the colours off.

```yaml
color_thresholds:
  temperature:
    - below: 17
      color: "#1565c0"
    - below: 20
      color: "#4fc3f7"
    - below: 24
      color: "#43a047"
    - below: 27
      color: "#fbc02d"
    - color: "#e53935"
  humidity:
    - below: 35
      color: "#ffb74d"
    - below: 60
      color: "#43a047"
    - color: "#1e88e5"
```

#### Options reference

The Environment card takes these options on top of the [common options](#common-options):

| Option | Required | Default | Description |
|---|---|---|---|
| `only_alerts` | ❌ | `false` | Keep only the readings outside the comfort range |
| `show_gauge` | ❌ | `true` | Thin gauge under each reading |
| `show_history` | ❌ | `true` | The last 24 hours of each reading as a curve behind its tile, its lowest and highest values in the tile's tooltip (5-minute statistics from the recorder, one query refreshed every 5 minutes) |
| `show_night` | ❌ | Rooms people sleep in | The last night's noise, see [Noise at night](#noise-at-night); `true` or `false` to choose |
| `night_from`, `night_to` | ❌ | `"22:30"`, `"07:00"` | The hours of the night |
| `night_threshold` | ❌ | `45` | Noise limit at night, in dB: above it, a peak |
| `thresholds` | ❌ | See above | Comfort limits per kind, in the sensor's unit |
| `color_thresholds` | ❌ | Temperature with `layout: tiles` | Background colour of a tile by its reading (YAML only): steps `{below, color}` per kind, see [Tiles and colours](#tiles-and-colours); `false` turns them off |
| `appliance_filter` | ❌ | `true` | Leave appliance sensors out of the automatic discovery, see [Appliance sensors](#appliance-sensors); `false` keeps every sensor of the area |

#### Noise at night

A bedroom, a child's room, a nursery or a guest room (from the area's name, or `room_type`) with a noise sensor shows the last night, from the recorder's 5-minute statistics: the sensor needs a `state_class` (`measurement`), as every sensor with long-term statistics. What counts is the loudest moment of each quarter of an hour; neighbouring quarters above the limit make one peak. From 10 dB above the limit, it is very noisy. The section keeps the last night until the next one is over; the header only speaks of it for the five hours after `night_to`.

```yaml
type: custom:room-environment-card
area: bedroom
night_from: "23:00"
night_to: "06:30"
night_threshold: 40
```

#### Appliance sensors

Only a room's ambient readings should count. An appliance — oven, fridge, freezer, wine cooler, dishwasher, washing machine, water heater, heat pump (flow / return), aquarium, pool, 3D printer — sits in the area through its device, and its own temperature or humidity sensors would otherwise be taken for the air of the room: an oven cooling at 60 °C turning the kitchen "Too hot" and dragging the house average up. By default the card leaves them out, so a room with no other sensor reads "No sensor" (and drops out of the overview average) instead of showing an appliance:

- a sensor whose **device** also exposes a `climate`, `water_heater`, `humidifier` or `number` setpoint entity, or a `select` / `sensor` for an operation state or program (Home Connect, Miele, LG ThinQ, SmartThings…), is skipped — those devices are appliances, not the room;
- a sensor whose entity ID or name holds an appliance word (oven, four, cavity, fridge, réfrigérateur, freezer, congélateur, dishwasher, lave-vaisselle, washer, lave-linge, dryer, boiler, water heater, chauffe-eau, ballon, cumulus, tank, aquarium, pool, piscine, spa, wine, cave à vin, kettle, flow, return, départ, retour, target, cible, setpoint, consigne…) is skipped too — this also catches template / Modbus appliance sensors that have no device;
- a **3D printer** is skipped: an entity of the Bambu Lab, OctoPrint, Moonraker, PrusaLink, Creality, Elegoo, Anycubic or FlashForge integration, a sensor named after a printer part (nozzle, buse, hotend, extruder, bed, lit chauffant, plateau, chamber, AMS, printer, imprimante…), or a sensor whose device also reports a print status, progress or stage;
- a temperature above **50 °C** (122 °F) is skipped: no room gets that hot, a device's inside does — except a sensor named sauna or hammam.

A sensor wrongly skipped can always be forced back in by listing it in `entities` (an explicit list wins over the discovery), and `appliance_filter: false` restores the old behaviour of taking every sensor of the area.

### Environment mini

Same options as the [Environment card](#environment), plus `zoom`; `columns`, `show_gauge` and `show_history` only shape the zoomed-in view:

```yaml
type: custom:room-environment-mini-card
area: living_room
navigation_path: /dashboard-home/living-room
zoom: true
exclude:
  - sensor.living_room_pm25
```

| Option | Required | Default | Description |
|---|---|---|---|
| `zoom` | ❌ | `true` | Zoom button switching to the full Environment card and back |

### Environment overview

Minimal:

```yaml
type: custom:room-environment-overview-card
```

Full options:

```yaml
type: custom:room-environment-overview-card
title: Indoor climate
columns: 3
sort: state
zoom: true
hide_when_clear: false
thresholds:
  co2: [800, 1200]
exclude_areas:
  - garage
exclude:
  - sensor.living_room_tv_temperature
rooms:
  - area: living_room
  - area: bedroom_1
    name: Bedroom
  - area: office
    navigation_path: /dashboard-home/office
  - area: cellar
    include:
      - sensor.cellar_temperature
    thresholds:
      humidity: [30, 40, 75, 85]
```

#### Options reference

| Option | Required | Default | Description |
|---|---|---|---|
| `title` | ❌ | `Indoor climate` | Card title |
| `show_title` | ❌ | `true` | Show the title in the header (e.g. `false` under a section heading of your own) |
| `columns` | ❌ | `3` | Number of room columns (1–6); on a card of 340 px or less at most 2, and 1 at 260 px or less (6 columns of a Sections view on a phone) |
| `sort` | ❌ | `name` | `name`, `state` to list the rooms needing a look first, or `ha` to follow Home Assistant's own order of the areas (Settings → Areas, labels & zones → Reorder) |
| `zoom` | ❌ | `true` | Show only the rooms with a reading outside the comfort range, with a detail button showing every room; `false` shows every room, always |
| `hide_when_clear` | ❌ | `false` | Hide the whole card when no room has a reading to check (every reading in the comfort range or merely cool); it shows again on its own as soon as a room needs a look |
| `view` | ❌ | `climate` | `noise`: a row per room with a noise sensor, its last 24 hours as a band. Each hour takes the colour of its loudest moment, against the room's `noise` thresholds, and the night's limit in the rooms people sleep in |
| `night_from`, `night_to`, `night_threshold` | ❌ | `"22:30"`, `"07:00"`, `45` | With `view: noise`: the hours and the limit of the night, as on the [Environment card](#noise-at-night) |
| `illustration` | ❌ | `true` | Illustrated header: the home's worst reading (else its average temperature and humidity) on a wall sensor; `false` keeps the classic header |
| `animations` | ❌ | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | ❌ | `auto` | `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `thresholds` | ❌ | See [Thresholds](#thresholds) | Comfort limits per kind, also used by the unfolded room |
| `exclude_areas` | ❌ | — | Rooms left out; the visual editor only offers the rooms the card finds |
| `exclude` | ❌ | — | Sensors left out of the tiles, the averages and the room details |
| `rooms` | ❌ | — | Room order and overrides (`area`, `name`, `icon`, `navigation_path`, as on the [Overview](#overview)), plus `thresholds` for that room only, on top of the card's, and `include`: sensors added to the room (from another room, without one, or left out by the discovery), counted there only and taken as they are, with no appliance filter; a sensor of no known kind gives no reading |
| `language` | ❌ | Auto | Force language: `en`, `fr`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from HA settings) |

## Screenshots

### Animations

One GIF per animated state, recorded from the real cards with mock data:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/sensors-blink.gif" alt="Open sensors blinking" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/sensors-blink-dark.gif" alt="Open sensors blinking, dark theme" width="400"> |

Open doors and windows blink (`rc-blink`) until they are closed; `blink: false` keeps them still.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-dim.gif" alt="Drag to dim" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-dim-dark.gif" alt="Drag to dim, dark theme" width="400"> |

Dragging a dimmable light sideways sets its brightness, the bar and the percentage following the finger.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-heating.gif" alt="Room banner, radiator heating" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-heating-dark.gif" alt="Room banner, radiator heating, dark theme" width="400"> |

The Room card's banner draws the room's heating: a radiator under the window that glows, its heat rising while it heats, and the roller shutter over the window at its position ([#137](https://github.com/juju35/ha-room-card/issues/137)).

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-cooling.gif" alt="Room banner, heat pump cooling" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-cooling-dark.gif" alt="Room banner, heat pump cooling, dark theme" width="400"> |

A climate that can cool (heat pump, A/C) is a split unit high on the wall, blowing warm air while it heats and cool air while it cools; the shutter box's LED blinks blue while the shutter moves.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-garage.gif" alt="Room banner, garage door opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-garage-dark.gif" alt="Room banner, garage door opening, dark theme" width="400"> |

A garage shows its door in place of the window, following the position of its cover; its LED is green closed, amber open and blinks blue while the door moves ([#193](https://github.com/juju35/ha-room-card/issues/193)).

### Overview

| Active rooms (default) | Every room (detail button) | Room details |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/overview-active.png" alt="Active rooms" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/overview-all.png" alt="Every room" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/overview-details.png" alt="Room details" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/overview-active-dark.png" alt="Active rooms dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/overview-all-dark.png" alt="Every room dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/overview-details-dark.png" alt="Room details dark" width="400"> |

**Grouped by floor** (`group_by: floor`): each room's temperature and humidity, its power draw, the solar production and its indicators.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/overview-floors.png" alt="Rooms grouped by floor" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/overview-floors-dark.png" alt="Rooms grouped by floor dark" width="400"> |

**Tiles layout** (`layout: tiles`): the room tiles at the size of the Tile card, here on a phone — two rooms per row, one on a small phone.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/overview-tiles.png" alt="Tiles layout" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/overview-tiles-dark.png" alt="Tiles layout dark" width="400"> |

**A room's lights**: a long press on a room's lights chip opens its lights' settings at the top of the card — a switch per light, and what it supports: brightness, white (warm to cold), colours. A tap on a light's name opens its details.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/overview-lights.png" alt="A room's lights" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/overview-lights-dark.png" alt="A room's lights dark" width="400"> |

### Room

| Busy room | All quiet |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-busy.png" alt="Busy room" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-quiet.png" alt="All quiet" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-busy-dark.png" alt="Busy room dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-quiet-dark.png" alt="All quiet dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-mini-busy.png" alt="Mini busy room" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-mini-quiet.png" alt="Mini all quiet" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-mini-busy-dark.png" alt="Mini busy room dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-mini-quiet-dark.png" alt="Mini all quiet dark" width="400"> |

| Folded sections (`collapsed: [plugs, sensors]`) | |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-folded.png" alt="Folded sections" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-folded-dark.png" alt="Folded sections dark" width="400"> |

| Control sections and indicators ([#114](https://github.com/juju35/ha-room-card/issues/114)) | Mini card with indicators |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-controls.png" alt="Control sections" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-mini-indicators.png" alt="Mini indicators" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-controls-dark.png" alt="Control sections dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-mini-indicators-dark.png" alt="Mini indicators dark" width="400"> |

| Mini card zoomed in | |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-mini-zoom.png" alt="Mini zoomed in" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-mini-zoom-dark.png" alt="Mini zoomed in dark" width="400"> |

| Tiles layout (`layout: tiles`) | |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-tiles.png" alt="Room tiles" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/room-tiles-dark.png" alt="Room tiles dark" width="400"> |

### Sensors

| A door open |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/sensors-open.png" alt="A door open" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/sensors-open-dark.png" alt="A door open dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/sensors-mini-open.png" alt="Mini a door open" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/sensors-mini-open-dark.png" alt="Mini a door open dark" width="400"> |

| Mini card zoomed in | |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/sensors-mini-zoom.png" alt="Mini zoomed in" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/sensors-mini-zoom-dark.png" alt="Mini zoomed in dark" width="400"> |

| Tiles layout (`layout: tiles`) | |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/sensors-tiles.png" alt="Sensors tiles" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/sensors-tiles-dark.png" alt="Sensors tiles dark" width="400"> |

### Lights

| Lights on | All off |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-on.png" alt="Lights on" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-off.png" alt="All off" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-on-dark.png" alt="Lights on dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-off-dark.png" alt="All off dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-mini-on.png" alt="Mini lights on" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-mini-off.png" alt="Mini all off" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-mini-on-dark.png" alt="Mini lights on dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-mini-off-dark.png" alt="Mini all off dark" width="400"> |

| Mini card zoomed in | |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-mini-zoom.png" alt="Mini zoomed in" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-mini-zoom-dark.png" alt="Mini zoomed in dark" width="400"> |

| Decor by room type (`room_type`) | |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-bedroom.png" alt="Bedroom" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-bedroom-dark.png" alt="Bedroom dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-kitchen.png" alt="Kitchen" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-kitchen-dark.png" alt="Kitchen dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-bathroom.png" alt="Bathroom" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-bathroom-dark.png" alt="Bathroom dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-garage.png" alt="Garage" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-garage-dark.png" alt="Garage dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-nursery.png" alt="Baby's room" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-nursery-dark.png" alt="Baby's room dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-teen.png" alt="Teenager's room" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-teen-dark.png" alt="Teenager's room dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-guest.png" alt="Guest room" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-guest-dark.png" alt="Guest room dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-cinema.png" alt="Home cinema" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-cinema-dark.png" alt="Home cinema dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-gym.png" alt="Gym" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-gym-dark.png" alt="Gym dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-games.png" alt="Games room" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-games-dark.png" alt="Games room dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-workshop.png" alt="Workshop" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-workshop-dark.png" alt="Workshop dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-cellar.png" alt="Cellar" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-cellar-dark.png" alt="Cellar dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-attic.png" alt="Attic" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-attic-dark.png" alt="Attic dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-veranda.png" alt="Conservatory" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-veranda-dark.png" alt="Conservatory dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-terrace.png" alt="Terrace" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-terrace-dark.png" alt="Terrace dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-garden.png" alt="Garden" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-garden-dark.png" alt="Garden dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-pool.png" alt="Pool" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-pool-dark.png" alt="Pool dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-neutral.png" alt="Neutral room" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-neutral-dark.png" alt="Neutral room dark" width="400"> |

| Tiles layout (`layout: tiles`) | |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-tiles.png" alt="Lights tiles" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/lights-tiles-dark.png" alt="Lights tiles dark" width="400"> |

### Plugs

| Plugs on | All off |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-on.png" alt="Plugs on" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-off.png" alt="All off" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-on-dark.png" alt="Plugs on dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-off-dark.png" alt="All off dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-mini-on.png" alt="Mini plugs on" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-mini-off.png" alt="Mini all off" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-mini-on-dark.png" alt="Mini plugs on dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-mini-off-dark.png" alt="Mini all off dark" width="400"> |

| Groups (`groups`) | One unfolded, a locked plug in it |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-groups.png" alt="Groups of plugs" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-groups-open.png" alt="Group unfolded" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-groups-dark.png" alt="Groups of plugs dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-groups-open-dark.png" alt="Group unfolded dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-mini-groups.png" alt="Mini groups of plugs" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-mini-groups-dark.png" alt="Mini groups of plugs dark" width="400"> |

| Mini card zoomed in | |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-mini-zoom.png" alt="Mini zoomed in" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-mini-zoom-dark.png" alt="Mini zoomed in dark" width="400"> |

| Tiles layout (`layout: tiles`) | |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-tiles.png" alt="Plugs tiles" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/switch-tiles-dark.png" alt="Plugs tiles dark" width="400"> |

### Environment

| Comfortable | Stuffy room |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-comfort.png" alt="Comfortable" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-stuffy.png" alt="Stuffy room" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-comfort-dark.png" alt="Comfortable dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-stuffy-dark.png" alt="Stuffy room dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-mini-comfort.png" alt="Mini comfortable" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-mini-stuffy.png" alt="Mini stuffy room" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-mini-comfort-dark.png" alt="Mini comfortable dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-mini-stuffy-dark.png" alt="Mini stuffy room dark" width="400"> |

| Restless night | Quiet night | Mini card |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-night-restless.png" alt="Restless night" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-night-calm.png" alt="Quiet night" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-night-mini.png" alt="Mini after a restless night" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-night-restless-dark.png" alt="Restless night dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-night-calm-dark.png" alt="Quiet night dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-night-mini-dark.png" alt="Mini after a restless night dark" width="400"> |

| Mini card zoomed in | |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-mini-zoom.png" alt="Mini zoomed in" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-mini-zoom-dark.png" alt="Mini zoomed in dark" width="400"> |

| Tiles layout (`layout: tiles`) | |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-tiles.png" alt="Temperatures tiles" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-tiles-dark.png" alt="Temperatures tiles dark" width="400"> |

### Environment overview

| Rooms to check (default) | Every room (detail button) | Room details |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-overview-check.png" alt="Rooms to check" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-overview-all.png" alt="Every room" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-overview-details.png" alt="Room details" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-overview-check-dark.png" alt="Rooms to check dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-overview-all-dark.png" alt="Every room dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-overview-details-dark.png" alt="Room details dark" width="400"> |

| Noise view (`view: noise`) | |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-overview-noise.png" alt="Noise view" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-room-card/main/screenshots/environment-overview-noise-dark.png" alt="Noise view dark" width="400"> |

## How it works

### Overview

The card goes through every entity with an area (set on the entity or on its device), with the same rules as the room cards:

- **Sensors**: `binary_sensor` with device class `door`, `window`, `opening` or `garage_door`
- **Presence**: `binary_sensor` with device class `occupancy`, `presence` or `motion`, camera detections included except pets, and vehicles outside the outdoor rooms
- **Lights**: every `light` except light groups, and every `switch` whose name contains *lumière*, *lampe*, *lamp*, *light*, *veilleuse* or *guirlande*
- **Plugs**: every other `switch` with device class `outlet`, or whose name contains *prise*, *multiprise*, *plug*, *outlet* or *socket*, or driven by a SONOFF BASIC-ZB1GSP, with the power sensor of the same device

#### Solar production

A `power` sensor of the room is a **production** when the Energy dashboard uses it as the power of a solar source — the room's other solar sensors are then left out, its micro-inverters being in that figure — or, failing that, when its entity ID or name says *solar*, *solaire*, *photovoltaic*, *PV* or *production*, without a word for another figure of the system (*load*, *grid*, *battery*, *consumption*, *router*…). It **counts nowhere** when it comes from a solar forecast integration or its name says *forecast*, *prévision*, *installed*, *crête* or *kWp* (or *peak*, *rated*, *estimated* for a solar one). Anything else is a consumption. When the names mislead, `power` and `solar` (under `rooms` on the Overview, on the card itself for the Room cards) say which is which.

A Home Assistant `switch` group of plugs is not counted itself: its members are, each once.

Hidden entities are skipped, and so are the configuration and diagnostic entities of lights and plugs (an indicator LED, say); door, window and presence sensors count whatever their entity category, like on the Sensors card. A room is shown when it has at least one of them, a cover, a climate entity (both shown as indicators) or a temperature / humidity reading — or when it is listed under `rooms` ([#168](https://github.com/juju35/ha-room-card/issues/168)). A room's `include` adds entities the discovery misses (no area, no recognised device class), counted in that room only.

A tile shows the most important state of the room: open doors and windows, otherwise *All closed* (or *All quiet* for a room without door or window sensors, nothing while someone is in it). A presence tints the room's icon and adds a person icon, last on the line of chips. The details of a room are the Sensors, Lights and Plugs cards of that area, for the kinds of entities the room has.

### Room

The card embeds the Lights, Plugs and Sensors cards of the area (and the Environment mini card's readings), each without its own frame or illustration, so it finds exactly what they find and acts the same way. Their `include` items are split by kind; `exclude`, `names`, `columns`, `layout` and `language` reach all of them. The header takes, in this order, an open or unavailable door or window, the worst environment reading at a warning or an alert, a presence, the lights on; otherwise *All quiet*.

### Sensors

The card keeps every `binary_sensor` of the area whose device class is `door`, `window`, `opening` or `garage_door`, and with `presence` (the default) `occupancy`, `presence` or `motion` (the area set on the entity, or on its device). Hidden entities are skipped. Camera detections count too (motion, person, line crossing), except the pet detections, and the vehicle detections outside an outdoor room: a sensor whose entity ID or name says *pet*, *animal*, *dog*, *cat* (*chien*, *chat*), or *vehicle*, *véhicule*, *car* (*voiture*). A room is outdoor when its name says *jardin*, *terrasse*, *balcon*, *patio*, *extérieur*, *cour*, *allée*, *porche*, *portail*, *parking*, *garden*, *terrace*, *balcony*, *outdoor*, *outside*, *yard*, *driveway*, *porch* or *gate*; `outdoor: true` / `false` overrides it. Leave out any other sensor with `exclude`. Smoke, carbon monoxide, gas and water leak detectors are left to [ha-safety-card](https://github.com/juju35/ha-safety-card).

The room is **in alert** when a sensor is open or unavailable (orange). Presence and motion are information, not alerts: shown in blue, they never change the header colour. Open doors and windows come first, then detected presence, then the others by name. The icon follows the sensor: a sensor whose entity ID contains `porte_fenetre`, `baie`, `sliding` or `patio` gets a sliding door, whatever its device class (garage doors, presence and motion sensors excepted), a `window` sensor (or a `door` sensor with `fenetre` / `window` in its ID) gets a window.

### Lights

The card keeps every `light` of the area (the area set on the entity, or on its device), plus every `switch` of the area whose name contains *lumière*, *lampe*, *lamp*, *light*, *veilleuse* or *guirlande* as a word. Hidden entities, configuration and diagnostic entities (such as indicator LEDs) and light groups are skipped.

Lights that are on come first, then by name. A tap calls `homeassistant.toggle`; dragging a dimmable light sideways shows the brightness under the finger and calls `light.turn_on` with `brightness_pct` on release; a hold opens the more-info dialog. The pill calls `homeassistant.turn_off` on the lights of the card that are on.

### Plugs

The card keeps every `switch` of the area (the area set on the entity, or on its device) whose device class is `outlet`, or whose name contains *prise*, *multiprise*, *plug*, *outlet* or *socket* as a word. A SONOFF BASIC-ZB1GSP (Zigbee2MQTT or ZHA) is recognised by the model of its device. Hidden entities and configuration or diagnostic entities are skipped, and so are switches whose name says they drive a light (*lumière*, *lampe*, *lamp*, *light*, *veilleuse*, *guirlande*): those belong to [room-lights-card](#lights).

The power draw comes from the first sensor of the same device with the `power` device class (W or kW), or from the `power` sensor set on the entity. Plugs that are on come first, the most power-hungry first, then by name. A tap calls `homeassistant.toggle`, a hold opens the more-info dialog, and the pill calls `homeassistant.turn_off` on the plugs of the card that are on when `all_off_button` is set.

### Environment

The card keeps every `sensor` of the area (the area set on the entity, or on its device) whose device class is `temperature`, `humidity`, `carbon_dioxide`, `pm25`, `pm10`, `volatile_organic_compounds`, `volatile_organic_compounds_parts`, `aqi`, `sound_pressure`, `illuminance`, `atmospheric_pressure` or `pressure` — the generic `pressure` class only for a reading in the air's range (800 to 1100 hPa, whatever the unit), so a boiler, water or tyre pressure is left out. Hidden entities and configuration or diagnostic entities (a battery or CPU temperature, say) are skipped: list another one in `exclude` if a device reports a reading that does not describe the room.

The sensors of a same kind make one reading: the mean of the ones reporting a number (unavailable and unknown sensors are left out, and a kind with none left is not shown; they are counted in a muted *N unavailable* tile, kept with `only_alerts`, whose tap opens the first of them); a single sensor keeps Home Assistant's formatting, a mean is shown with one decimal for temperature and none for the others. A tap opens the details of the first sensor of the reading.

Each reading falls in one of five bands of its [thresholds](#thresholds). The header takes the reading with the highest severity (alert, then warning, then information), the kind order breaking ties. Values are formatted by Home Assistant (number format and display precision of the entity); a tap opens the more-info dialog with its history.

### Environment overview

The card finds the rooms the way the Environment card does, area by area (plus each room's `include`), and shows each with the same readings and levels. A room needs a look when one of its readings is in a warning or alert band; the header counts those rooms, and its averages count each room once (its mean temperature and humidity).

## Development

```bash
npm install
npm run build        # bundles src/*.js into dist/ha-room-card.js and stamps the version of package.json
npm run check        # builds and checks the bundle (run in CI)
npm run screenshots  # renders every card with mock data into screenshots/, and the animation GIFs (needs ffmpeg)
```

Each card has its own source in `src/`; the build wraps each one in its own block and concatenates them into the single file the Marketplace installs. `dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built file to the release, which is where the Marketplace installs it from.

### Releasing

1. Bump `version` in `package.json`
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-room-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the bundle, creates the tag and the GitHub release with the changelog section as notes, and attaches `ha-room-card.js`

## Translations

The cards auto-detect the language from your Home Assistant settings. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

A regional variant uses its base language (`fr-FR` → `fr`, `de-CH` → `de`, and `pt-BR` → `pt`, European Portuguese); a language without translations falls back to English.

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-room-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
