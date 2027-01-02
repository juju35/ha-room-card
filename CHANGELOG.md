# Changelog

## Unreleased

### Fixes
- Lights and Plugs cards, full and mini: an unavailable entity no longer counts as off. The header says *1 unavailable* instead of *All off*, or *1 on · 1 unavailable* when something is on, and `hide_when_off` keeps the card on the page until everything is really off.

## 2.35.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for every card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 2.34.0 - 2026-12-29

### Features
- **`fold`**: the Environment card folds on its header, with the button of the mini cards. `auto` unfolds it when a reading is not good. House Card (1.12.0 or later) uses it for the open rooms; nothing changes without it.

## 2.33.1 - 2026-12-29

### Performance
- The status beside the title is no longer measured at each reading: only when the header says something else, or has another width. A reading that changes costs the Environment card about half as much without its picture, a third less with it.

## 2.33.0 - 2026-12-28

### Features
- **Overview and Environment overview**: the details of an open room start with its name and a button that folds them back, handy on a phone (#215).
- **Overview and Environment overview**: the details of a room open right under its row instead of at the top of the card, where a tile further down left them off the screen.

## 2.32.0 - 2026-12-28

### Features
- **Room card inside another card**: a card that already shows the room's picture and name, such as the coming House card, can now hold the Room card without its header or frame. Nothing changes for a Room card on a dashboard.

## 2.31.1 - 2026-12-27

### Fixes
- **Header**: in a garage, the car of the picture is a new, more detailed green one.
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.

## 2.31.0 - 2026-12-26

### Features
- Room card and Room mini card: **`thresholds`**, the comfort limits of the readings per kind, as on the Environment cards; also in the visual editor, under *Advanced*. The status and the colours follow them, so a room no longer reads red here and orange on the Environment overview (#208).

## 2.30.0 - 2026-12-26

### Features
- Environment card: **last night's noise** in the rooms people sleep in, with a noise sensor: one line after a quiet night, unfolded after a restless one with the night by quarters of an hour and its loudest peaks. The night has its own hours and limit (`night_from`, `night_to`, `night_threshold`), and `show_night` turns it on or off in any room.
- Environment mini card: the morning after a restless night, a chip with its loudest moment.
- Environment overview: a **noise view** (`view: noise`), the last 24 hours of every room as a band, with the noise now.

## 2.29.2 - 2026-12-25

### Fixes
- Environment cards: with neither temperature nor humidity, the wall sensor of the illustrated header shows the reading that needs a look, else the first one (a light level, say) and its unit; its screen showed only a dash. The Environment overview shows the home's average.
- Environment cards: the status goes under the title rather than running over the wall sensor on a narrow card.

## 2.29.1 - 2026-12-24

### Fixes
- Sensors and Room cards: the furniture of the illustrated header no longer runs behind the door and the window, cut in half. Each room is arranged around them: what is low stands under the window, the rest beside it. On the Sensors card, the window hangs a little higher.
- The contact sensors are fixed on the door and the window, the sensor on the frame and the magnet on the leaf of the door. They floated on the wall beside them, near the ground outdoors.

## 2.29.0 - 2026-12-24

### Features
- **The same rooms everywhere**: the furniture of the illustrated headers is the one of the banners of ha-dashboard-header, so that a room looks the same in every ha-* card: the purple sofa, the fitted kitchen, the billiard table, the garden shed, the whole loggia with its two armchairs…

### Fixes
- **Sensors**: an open patio door or sliding door opens the door of the picture, a glazed one towards the garden; it opened the window.
- An area named *Balcony* (in any language of the cards) shows the loggia in the illustrated headers; only its icon did.
- **Visual editors**: `room_type: none` is called *Neutral*, as in the other cards.

## 2.28.0 - 2026-12-24

### Features
- **Thirteen new rooms** for the illustrated headers (`room_type`, also in the visual editor): baby's room (`nursery`), teenager's room (`teen`), guest room (`guest`), home cinema (`cinema`), gym (`gym`), games room (`games`), workshop (`workshop`), cellar (`cellar`), attic (`attic`), conservatory (`veranda`), terrace (`terrace`), garden (`garden`) and pool (`pool`), each with its wall, floor, furniture and lamps, by day and by night. Outdoors, the lamps are a wall lantern and bollards, and the door to the house takes the window's place.
- They are guessed from the area's name or icon. A baby's room was drawn as a child's room and a workshop as a garage: `room_type: kids` and `room_type: garage` bring those pictures back. A workshop with a garage door still shows it.
- **Plugs**: the header now shows the furniture of its room, like the other cards; it kept the neutral room's whatever the room.
- **Sensors**: the door is the room's: the front door in the entrance, a steel one in the garage, the workshop and the cellar, a glazed one towards the garden, an inner door opening on a lit landing everywhere else. The furniture of the room is easier to make out behind the door and the window. Outdoors, loggia included, both are on the wall of the house, with the light on inside when they open, and the presence is in front of it.
- **Environment overview**: `room_type` is in the visual editor too.

## 2.27.0 - 2026-12-24

### Features
- **The subject first** in every illustrated header: what the card is about is larger, more detailed and in full colour, the room's furniture drawn quietly behind it on textured walls and floors.
  - **Lights**: one lamp for each light, up to four (three before), the ones on first, each lighting its corner of the room in its own colour.
  - **Room**: a larger lamp, window, wall plug, person and heating; the shutter, the garage door, the split unit and the radiator keep following their state. In a loggia, open to the outside, the door to the house takes the window's place.
  - **Sensors**: a door, a window and a presence of the same size, each clearly at rest or not, in the room they are in.
  - **Plugs**: three large wall plugs, the ones on showing what they feed, the first one red on an overload. The electrical panel and its gauge leave the picture.
  - **Environment**: the reading in large figures, with flakes, warm air, drops or dust around it.
  - **Overview**: a larger cutaway house, its rooms furnished.

## 2.26.0 - 2026-12-23

### Features
- **Overview**: `rooms[].indicators` shows your own indicators on a room's tile (#195), any entity with its icon, colour, label and condition, with the options of the Room card. They are kept with `auto_indicators: false`, and reach the room's details with `details: room`.
- **Overview, Room and Room mini**: the solar production is told apart from the consumption (#197). It has an amber chip of its own with a solar panel, on the tile and in the header, and no longer adds up to the power draw; solar forecasts and the installed power count nowhere. It is found from the Energy dashboard's solar power, else from the sensors' names.
- `power` and `solar` pick a room's consumption and production sensors by hand, from any room: under `rooms` on the Overview, on the card itself for the Room cards; `solar: false` shows none (#197).

## 2.25.0 - 2026-12-23

### Features
- **Room and Room mini**: the picture of a garage shows its garage door in place of the window (#193). The door follows the `current_position` of the room's `garage` cover, its LED blinking blue while it opens or closes; without such a cover, a `garage_door` sensor draws it open or closed. Open, it shows the drive outside, by day or by night.
- New `illustration_opening` option (`auto`, `window`, `garage_door` or `none`, also in the visual editor): `auto`, the default, draws the door only in a garage that has one. `illustration_cover` picks the door among several (the most open one otherwise), and `illustration_window: false` still draws neither.
- The status pill counts a garage door left open when only its cover tells it (*1 open* instead of *All quiet*); a room with a `garage_door` sensor keeps counting that sensor (#193).

## 2.24.0 - 2026-12-23

### Features
- **Plugs, Plugs mini and Room**: groups of plugs (#188), from the new `groups` option (`{name, icon, entities}`) or from Home Assistant's `switch` groups, recognised with their members. A group is one tile with how many of its plugs are on and their power draw together; a tap turns them all off when one is on, on otherwise; a chevron unfolds them, each switchable on its own (`show_members: false` leaves it out, also in the visual editor). On the mini card a group is one pill.
- `locked` and `read_only` hold inside a group: its members are switched one by one, never through the Home Assistant group, and a locked plug is left as it is. A Home Assistant group listed in `locked` locks its members.
- Each plug counts once in the header, the Room card and the Overview, whatever its groups: a `switch` group named like a plug no longer counts as one more plug next to its members.

## 2.23.0 - 2026-12-23

### Features
- **Plugs, Room and Overview**: the SONOFF BASIC-ZB1GSP relay is found by the model of its device (Zigbee2MQTT, ZHA), whatever its name, with its power draw; its settings (network indicator, outlet protection, overload limits) are left out. Named like a light, it goes to the Lights cards (#189).

## 2.22.0 - 2026-12-22

### Features
- **Overview**: a presence is shown by the header's person icon on the room tiles, in place of the word *Presence*; the state line keeps saying whether the room is closed, and *All quiet* is no longer said of a room someone is in (#181).
- **Overview**: the person icon is last on its line, in the header and on the tiles, so the lights, plugs and power chips no longer move when a presence starts or ends (#181).

## 2.21.0 - 2026-12-22

### Features
- **Lights and Lights mini**: the illustrated header shows the room's own decor — living room, bedroom, kids' room, kitchen, dining room, bathroom, toilets, hallway, entrance, office, laundry room, garage, loggia — with its wall, floor, furniture and the lamps such a room has: a floor lamp by the sofa, a bedside lamp, a night light, a strip under the kitchen cupboards or over the mirror, tubes in the garage, string lights on the loggia. The first three lights light them in their own colour, and the room is darker when all are off.
- `room_type` now applies to these cards too (also in the visual editor): guessed from the area's name or icon by default, `none` for the dining table and its pendant lamps as before.

## 2.20.0 - 2026-12-22

### Features
- **Environment, Room, Sensors, Plugs** and their mini cards: a new room type, the loggia (`room_type: loggia`, also in the visual editor), guessed from the area's name or its balcony icon: white pillars, a wooden ceiling with string lights, a railing over the hills, an armchair and a deck, day and night, like the loggia of the dashboard header.
- An area named *Loggia* is an outdoor one, like a terrace: its temperature, humidity and noise are information only on the Environment cards (set `thresholds` to bring the levels back), and camera vehicle detections count on the Sensors cards.

## 2.19.0 - 2026-12-22

### Features
- The illustrated headers of every card are redrawn, day and night: the room's real furniture instead of silhouettes on the Room and Environment cards, wallpaper or tiles on the walls, a view through the window.
- **Lights**: the pendant lamps hang over a dining table, in the lights' colours. **Plugs**: a screen, a lamp and a coffee maker work when their plug is on. **Overview**: the cutaway house stands in its garden, its rooms furnished. **Sensors**: a panelled door, a window that opens, someone walking in.
- Every state stays drawn: roller shutter, radiator or heat pump, contacts, presence, comfort colours, snow, mist, heat and stale air.
- The picture fades in right of the text, whatever the length of the title and the width of the card.

## 2.18.1 - 2026-12-22

### Fixes
- **Overview and Room**: without the illustration, a narrow card's header is laid out as on the banner (#181): the chips sit beside the icon, right under the title and the status, instead of on a line of their own below the icon. With `show_title: false` the title no longer leaves an empty space, on every card, and with no status either (`hide_quiet`) the chips are centred on the icon.

## 2.18.0 - 2026-12-21

### Features
- **Room, Lights** and their mini cards (zoomed in): `light_navigation_path` opens a dashboard when a light is tapped instead of toggling it (#178) — one path for every light (also in the visual editor), or a map of entity ID to path in YAML, a light left out of the map still toggling. The tile's icon (or Space from the keyboard) still switches the light, a drag still dims it, a hold still opens its details.

## 2.17.0 - 2026-12-21

### Features
- **Room and Room mini**: the header's power draw is now the sum of every power sensor of the room, like the Overview's, so that both show the same figure (#176): a meter on no plug (an oven, a circuit) counts, a sensor nested under another one of the room in the Energy dashboard is not counted twice. It has a chip of its own from 1 W; `exclude` leaves a sensor out, `include` adds one. `power: plugs` (also in the visual editor) brings back the plugs on only.
- **Overview**: `hide_quiet` hides *All quiet* in the header and on the tiles, alerts and the other statuses still shown (#173), and `individual_temperatures` shows each temperature sensor of a room instead of their mean (#172). Both are off by default and in the visual editor.

## 2.16.0 - 2026-12-20

### Features
- **Protected plugs** (#170): the new `locked` option lists plugs that cannot be switched from the card — the router, a fridge, a camera — and `read_only: true` locks every plug of the card. They keep their state and power draw and show a small lock; a tap opens their details instead of toggling them, and the turn-everything-off pill leaves them on. `locked` takes entity IDs, `{entity}` items or a single ID. On the Plugs and Plugs mini cards (visual editor included, the mini card's pills show the lock too), the Room card (its Plugs section, and its More section, where a locked switch shows its state with no toggle) and the Overview, whose plugs chip counts and turns off only the other plugs, its room details leaving them on too.

## 2.15.5 - 2026-12-19

### Fixes
- Overview: a room with only covers, climate entities or temperature / humidity readings now gets its tile, and so does any room listed under `rooms`; tapping a room with no sensors, lights nor plugs unfolds its Room card, and the Room card of the details gets every `include` item of the room, covers, climate and readings included (#168).

## 2.15.4 - 2026-12-19

### Fixes
- Scenes and buttons never used yet (state `unknown`, e.g. Philips Hue scenes) are no longer greyed out: they can be tapped again. Only an `unavailable` one stays disabled.

## 2.15.3 - 2026-12-16

### Fixes
- Correct the Overview navigation setup with a complete dashboard and Room subview example (#163).

## 2.15.2 - 2026-12-14

### Fixes
- **Same gap under every section header** (#161): in the Room card, the rows of the Appliances section (and of the other control sections: Locks, Climate, Covers, Media, Custom) no longer sit flush against their header; they leave the same 8 px gap as the Lights, Plugs and Sensors tiles.

## 2.15.1 - 2026-12-13

### Fixes
- **Appliances found more reliably**: the Room card's Appliances section (and the overview's "appliance running" chip) also recognises a machine state by its translation key, so a renamed Home Connect `operation_state` sensor is still found, and the state / status sensor of a coffee machine, hood or hob by its device name; when a device has both, the machine state wins. An appliance state listed in `include` now goes to Appliances instead of Sensors, and the visual editor offers these sensors and selects (no other select). The Environment cards' appliance filter also spots an appliance by its renamed operation state.

## 2.15.0 - 2026-12-13

### Features
- **Home Assistant's own order** (#157): `sort: ha` on the Overview and the Indoor climate overview lists the rooms in the order set by hand in Home Assistant (Settings → Areas, labels & zones → Reorder); with `group_by: floor`, the floors follow it too instead of their level. A `rooms` list still comes first. Offered in the visual editor's sort menu.

## 2.14.0 - 2026-12-12

### Features
- **Room overview, tiles layout** (#146): `layout: tiles` (also in the visual editor) shows the room tiles at the size of Home Assistant's Tile card — 40 px icon, name 14 px, state, readings and chips 12 px — easier to read and tap on a phone. Two rooms per row on a phone or a narrow column (up to 560 px), one on a small phone (up to 340 px), `columns` elsewhere. The compact layout stays the default.

## 2.13.0 - 2026-12-12

### Features
- **Air pressure** (#149): the Environment card, its mini card, the room card's readings and the environment overview show the room's air pressure — sensors of class `atmospheric_pressure`, and of class `pressure` when the value is in the air's range (800 to 1100 hPa, whatever the unit), so a boiler, water or tyre pressure is left out. Information only, like the light level: a gauge over the usual weather range (970 to 1050 hPa, converted to the sensor's unit), no comfort colour unless you set `thresholds: { pressure: [...] }`; several sensors make one mean, their units (hPa, mbar, inHg…) converted to the first one's.

## 2.12.0 - 2026-12-12

### Features
- **Room overview, a room's lights** — a long press on a room's lights chip opens, at the top of the card, its lights' settings: a switch per light and what it supports — brightness, white (warm to cold) and colours; a tap on a light's name opens its details. A tap on the tile still unfolds the room (#147).

## 2.11.4 - 2026-12-12

### Fixes
- **Room overview, readability**: on the grey room tiles, the amber texts (*1 open*, a warm reading, the numbers of the light and heating chips) are darkened toward the text colour (lightened in a dark theme), readable on the grey; same sizes, same icons and icon colours (#146).

## 2.11.3 - 2026-12-12

### Fixes
- **3D printers** ([#153](https://github.com/juju35/ha-room-card/issues/153)): a printer's nozzle, bed, chamber and AMS readings are no longer taken for the room's temperature and humidity (a room "Too hot" at 98 °C). The appliance filter now skips the entities of 3D printer integrations (Bambu Lab, OctoPrint, Moonraker, PrusaLink…), sensors named after a printer part or a target (nozzle, buse, bed, lit chauffant, chamber, AMS, target, cible…), sensors of a device that reports a print status, and any temperature above 50 °C (122 °F), a sauna excepted. A sensor wrongly skipped can still be listed in `entities`.

## 2.11.2 - 2026-12-12

### Fixes
- Translations: a card built before its language file had loaded (masonry view, cached view, cold start of the companion app) is now redrawn in its language too, attached to the page or not. A language file that fails to load is fetched again (after 1, 2, 4, 8 then 16 s), and the language picked in Home Assistant is preloaded along with the page's. The visual editors relabel their fields once the translations are in.
- Buttons follow the ha-* charter: an outline on a see-through face, never filled. The room card's controls show their state by a coloured outline and icon, the lights card's scenes are neutral outlines (18 px radius, 13 px text), the overview's confirmation gets a neutral Cancel and an accent-outlined main button; hover tints the face lightly.

## 2.11.1 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a fraction of a pixel kept the old placement, the title cut beside the pill.

## 2.11.0 - 2026-12-06

### Features
- **Overview** ([#142](https://github.com/juju35/ha-room-card/issues/142)):
  - `group_by: floor` groups the rooms under a heading per Home Assistant floor (by level, the rooms with no floor last).
  - Each tile shows the room's mean temperature and humidity under its state (`show_environment`) and the Room card's indicators among its chips — a lock unlocked or jammed, heating, cooling, covers open, playing, an appliance running (`auto_indicators`).
  - The room's power draw is now the sum of every power sensor of the room, in a chip of its own on the tile and in the header; a sensor nested under an upstream device measured in the same room (Energy dashboard) is not counted twice, others can be left out with `exclude`; `power: plugs` keeps the former plugs-only total.
  - `names` renames entities in the room details and the plugs confirmation, as on the room cards.
  - `details: room` unfolds the room's whole Room card instead of its Sensors, Lights and Plugs cards.

## 2.10.0 - 2026-12-05

### Features
- **Rooms with no window** (`room-card` / `room-mini-card`, [#140](https://github.com/juju35/ha-room-card/issues/140)): the new `illustration_window` option (default `true`) — `illustration_window: false` leaves the window, its contact, its breeze and its roller shutter out of the banner, the lamp, the plug, the heating and the motion detector and their animations unchanged. Also in the visual editor (*Window in the picture*).

## 2.9.0 - 2026-12-05

### Features
- **Shutters and heating in the Room card's picture** (`room-card` / `room-mini-card`, [#137](https://github.com/juju35/ha-room-card/issues/137)): the window's roller shutter at its position (the mean `current_position` of the room's shutters, blinds, shades and curtains, or the cover set by the new `illustration_cover` option), its box's LED blinking while it moves; a radiator under the window that glows, its heat rising while the room's climate heats (`hvac_action`), or a split unit on the wall for an air conditioner or a heat pump (a climate that can cool, dry or only fan), blowing warm or cool air. Still when idle; `illustration_cover` falls back to the room's shutters when its cover is missing or unavailable.

## 2.8.1 - 2026-12-05

### Fixes
- `hide_status`: an alert (a jammed lock, a reading at alert level) always shows, even when listed; `lock_jammed` leaves the visual editor's choices.
- Room card: with its status hidden, the badge keeps it as its tooltip, as the mini card's does; the editor's help says that an alert always shows.

## 2.8.0 - 2026-12-05

### Features
- **Hide statuses** (`hide_status`) on `room-card` / `room-mini-card`: the statuses picked stay out of the header, the pill showing only for the others — `quiet` (*All quiet*), `lights_on`, `occupied`, `open`, `lock_jammed`, `too_cold`, `too_hot`, `too_dry`, `too_humid`, `high_co2`, `poor_air`, `noisy`. With `hide_status: [quiet]`, a quiet room's header stays bare and *Occupied* or *Too cold* still show. The badge keeps the status's colour.
- Visual editor: a **Hide the status** field on the room cards, one box per status, in the card's language.

### Fixes
- Room mini card and the mini cards' reading chips: the icon of a pill is centred. A pill was also styled as the status pill (its icon moved 2 px left) and kept the room after the icon meant for a text, so an icon-only pill (someone there, an indicator) had its icon off to the left; and the icon sat on the text's baseline, a little low. Both are now centred, with or without a text.

## 2.7.0 - 2026-12-05

### Features
- **Room icon** (`icon`) on `room-card` / `room-mini-card`: the header badge's icon, whatever `area` says — a card built with `include` and no `area` gets its room's icon without bringing the whole area back; an alert (open door or window, a reading needing a look, a lock jammed) still shows its own icon (#132). On `room-overview-card`, `rooms[].icon` already did it.
- **Room picture** (`picture`) on `room-card` / `room-mini-card`: a photo of the room in the banner in place of the drawn scene — a URL, a `/local/` path, or `area` for the picture Home Assistant keeps for the area; `picture_night` by night, `picture_position` to frame a wide photo in the 90 px banner; a scrim keeps the title and the status pill readable. On `room-overview-card`, `rooms[].picture` puts the photo in the room tile's round badge, ringed in the colour of the room's state (#131).
- Visual editor: **Icon** and **Room picture** fields on the room cards.

## 2.6.1 - 2026-12-03

### Fixes
- **Outlets as child devices** (Home Assistant 2026.12: multi-outlet plugs of Matter, ZHA, HomeKit and UniFi): an outlet whose child device has no area of its own counts in the room of its plug, so it no longer drops out of the room cards and the overview, and the plugs card and the overview show the plug's power when the outlet has no power sensor of its own.
- **Power totals**: plugs sharing one power sensor (the outlets of a plug that only measures as a whole) count it once in the totals of the plugs card, the room card and the overview, instead of once per outlet.

## 2.6.0 - 2026-12-03

### Features
- Room card and Room mini card: a **Locks** section for the room's locks (#127), after Sensors — each lock drawn as on the Smart Lock card (its model's picture, coloured and moving with its state), **lock** / **unlock** at once and **open** (the latch of a Nuki and others) on a second tap within 3 s; a lock that asks for a code opens its details. `confirm_unlock: true` asks for the second tap to unlock too. A jammed lock turns the room's status red (*Lock jammed*); indicators for a lock unlocked or jammed. `sections` and `collapsed` take `locks`; `include` routes `lock` entities to it.

## 2.5.2 - 2026-11-28

### Fixes
- `navigation_path` (the title of every card, the rooms of the overviews) opens the page through Home Assistant's own `navigate` action, like a native card (#121): the back arrow of a subview opened this way, in this dashboard or another one, returns to the page of the card instead of the first view of the subview's dashboard.

## 2.5.1 - 2026-11-28

### Fixes
- Sensors card and Sensors section of the Room card: `include` now offers helpers and template entities that are not binary sensors (#118). An `input_boolean` reads as an opening (on = open); a `sensor` with no unit (a template's text state, say) shows its state as it is, with an information icon unless the entity sets one, and never counts as open nor warns when unknown or unavailable. On the Room card, a sensor of a known reading kind still goes to the environment line, any other one to Sensors, and moves to the environment line once it reports its device class.

## 2.5.0 - 2026-11-28

### Features
- Room card: `section_titles` renames the sections (`section_titles: {sensors: Openings}`), the others keep their name (#115).
- Sensors cards (and the Sensors section of the Room card): the icon set on the entity in Home Assistant, or a template's `icon`, replaces the door / window / presence icon, as on the Lights and Plugs cards (#115).

## 2.4.0 - 2026-11-28

### Features
- Room card and Room mini card: control sections for what else the room holds (#114), each shown only when the area has some — **Climate** (the set temperature with − / +, sent once the taps pause), **Covers** (open / stop / close and the position), **Media** (what plays, play / pause, power on), **Appliances** (a washer's, dishwasher's, dryer's or oven's machine state with its remaining time) and **More** for your own `custom_entities` (toggles and buttons). `sections` and `collapsed` take `climate`, `covers`, `media`, `appliances` and `custom`; `include` routes `climate`, `cover` and `media_player` entities to them.
- Indicators after the readings (mini card) and under the title (full card): heating, cooling, covers open, a media player playing, an appliance running with its remaining time, only while it happens (`auto_indicators: false` leaves them out), then your own `indicators` — any entity with its icon, colour, label and condition (`state`, `state_not`, `above`, `below`, `show_state`).

## 2.3.2 - 2026-11-27

### Fixes
- Tiles have the 10 px corner radius shared by the ha-* cards.

## 2.3.1 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/room-card/` (entry `src/room-card/index.js`), `src/room-environment-card/` (entry `src/room-environment-card/index.js`), `src/room-lights-card/` (entry `src/room-lights-card/index.js`), `src/room-overview-card/` (entry `src/room-overview-card/index.js`), `src/room-sensors-card/` (entry `src/room-sensors-card/index.js`), `src/shared/` (entry `src/shared/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 2.3.0 - 2026-11-22

### Features
- New Room card (`custom:room-card`): a whole room in one card, from its area — the illustrated header shows the room over its furniture (a lamp, the window, a wall plug, someone walking in), with the room's status (an opening, then a reading needing a look, a presence, the lights on) and chips for someone there, the lights on and the plugs' power draw; the environment readings on a line under it; then one foldable section each for the lights, plugs and door / window / presence sensors, each being the matching room card with its tiles and actions. `sections` picks and orders the sections, `collapsed` folds some at first, `show_environment: false` drops the readings, and `include` items go to the section of their kind (#106).
- New Room mini card (`custom:room-mini-card`): the same room on two lines — its status, readings and a pill for the lights on, the plugs on and someone there — with a zoom to the full Room card.

### Maintenance
- The header chips' styles and the illustration's lamp, breeze and motion detector are shared between the cards (no change in how they look).

## 2.2.3 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 2.2.2 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 2.2.1 - 2026-11-20

### Fixes
- Every card: a state update no longer rebuilds the card's content. The nodes are updated in place (text, attributes, classes), so the card keeps its height, its icons and its scene animations from one update to the next, and an update of an entity the card does not show changes nothing. Before, each update rewrote the whole card: the status pill was measured before Home Assistant's `<ha-card>` had laid out its new content and jumped to the wrong line (the card's height changed on narrow cards, more so without the illustration), and the sections view reflowed, which made the page move by itself.
- Banner status pill: fitted once Home Assistant's `<ha-card>` has drawn its content, not before (it was measured at 0 px on a freshly drawn card).

### Performance
- Every card: the change test serialises the card's configuration once per configuration, not on every update of Home Assistant; the status pill is no longer measured again by a mutation observer on every redraw (each draw already measures it), and the width observer is let go while the card is off the page.

### Maintenance
- Overview: the buttons of the confirmation popup are typed `button`.

## 2.2.0 - 2026-11-20

### Features
- Overview and Environment overview: `include` in a `rooms` item adds entities the discovery misses (no area, no recognised device class, a template gate say) to that room; each item is an entity ID or `{entity, name, icon}`. They count in that room only, in its tile, the totals and its details. On the Overview they are sorted by domain whatever their device class (a binary sensor without a presence class is an opening); on the Environment overview the sensors are taken as they are, with no appliance filter (#99).

## 2.1.1 - 2026-11-20

### Fixes
- Environment cards: a temperature/humidity sensor whose device also exposes its own settings as numbers with no entity category (comfort range, calibration offset, remote-source readings shown on its screen, alarm thresholds, reporting interval — SONOFF SNZB-02D/02DR2 under Zigbee2MQTT or ZHA, say) is no longer taken for an appliance, so its room shows its readings again without disabling those entities (#98). A real setpoint `number` still marks an appliance.

## 2.1.0 - 2026-11-18

### Features
- Environment overview card: new `hide_when_clear` option (also in the visual editor) hiding the whole card while no room has a reading to check; it shows again on its own as soon as a room needs a look, and stays visible in the card editor preview.

## 2.0.2 - 2026-11-18

### Fixes
- Hidden cards (`hide_when_clear`, `hide_when_off`) no longer leave an empty slot in a sections view; they stay visible in the card editor preview.

## 2.0.1 - 2026-11-18

### Fixes
- Illustrated header: `illustration_theme: auto` now follows the Home Assistant theme alone — a light theme keeps the day picture after sunset, a dark theme still shows the night one.

## 2.0.0 - 2026-11-18

### Breaking changes
- Smoke, carbon monoxide, gas and water leak detectors (`smoke`, `carbon_monoxide`, `gas`, `moisture`) are no longer picked up by the Sensors, Sensors mini and Overview cards: they belong to [ha-safety-card](https://github.com/juju35/ha-safety-card) (`safety-card`, `safety-mini-card`, `safety-overview-card`), which also shows their battery, end of life and test button. The room cards now cover doors, windows, openings and presence only, so the same alarm no longer shows on two cards. The leak and smoke pictures of the illustrated headers, the red alarm level and the *Water leak* / *Smoke detected* statuses go with them.

## 1.28.0 - 2026-11-17

### Features
- Animated illustrated header on every card (90 px, full and mini cards): title and status on the room's wall at the left, an illustration of the card's theme at the right, drawn from its entities, over a 10 px floor strip edge to edge. The header icon keeps the status colour, day and night.
  - Lights: pendant lamps lit in the lights' own colours, the room darker when everything is off (light theme only, no room).
  - Sensors: the door and window open with their contacts, someone walks in under the motion detector's beam, a puddle and a red puck on a leak, smoke on a smoke, CO or gas alarm.
  - Plugs: electrical panel whose gauge fills with the plugs on, current flowing in their cords; from `overload_power` W together (3000 by default, `0` to never warn, settable in the editor) the panel shows an overload and the header icon turns amber.
  - Environment: wall sensor showing the reading that matters in its comfort colour, snow at the window when cold, mist when humid, a strong sun and a wilting plant when hot, a haze when the air is stale.
  - Overview: a cutaway house (two floors, four rooms) whose rooms show the home's state: someone there in blue, a light on as a warm glow, an opening in amber, a leak in red with a drip, a puddle and an alert badge. The environment overview shows the home's worst reading or its averages.
- `room_type` (Sensors, Plugs, Environment): wall colour, furniture silhouette and floor (tiles, concrete or parquet) of the room — living, bedroom, kids, kitchen, dining, bathroom, toilets, hallway, entry, office, laundry, garage or none — guessed from the area's name or icon by default.
- Night pictures after sunset (`sun.sun`) or with the dark theme, even while the sun is up; `illustration_theme: day | night` forces one, `illustration: false` keeps the classic header. Animations stop with reduced motion. New options in the visual editors, translated in every language.
- Status pill on the banner, right after the title: a coloured dot (the power icon when it turns everything off) and the status, in the badge's colour on a frosted tint; it stays beside the title only while the whole title and the pill's whole label fit on that row (measured in the real fonts, so in every language), otherwise it takes its own line under a one-line subtitle (or the overviews' counters), keeping its dot alone when even that would not fit above the floor strip and under 200 px; the classic header (`illustration: false`) follows the same rule, its pill right after the title (no longer at the far right), and a label too long even on its own line (an empty-state sentence) wraps to a second line instead of being cut. The detail / expand / collapse button is a 24 px frosted round button 5 px from the banner's top right corner, the scene stepping aside to leave it room.

## 1.27.2 - 2026-11-16

### Fixes
- Environment and environment-overview cards no longer take an appliance's own sensor (oven cavity, fridge, freezer, dishwasher, water heater, heat-pump flow/return, aquarium, pool…) as the room reading: an oven cooling at 60 °C made the kitchen "Too hot" and dragged the house average up. Appliance sensors are now left out of the automatic discovery by companion-entity detection (a device that also has a `climate`, `water_heater`, `humidifier`, `number` setpoint, or an operation-state/program entity) and an appliance word list; a room left without an ambient sensor reads "No sensor" and drops out of the overview average. A sensor wrongly skipped can be forced back in through `entities`, and `appliance_filter: false` restores the old behaviour ([#89](https://github.com/juju35/ha-room-card/issues/89), reported by @FredM67).

## 1.27.1 - 2026-11-16

### Fixes
- Overview and environment-overview tiles keep a neutral background at every level (tile look B); the state reads from the tinted icon badge, the coloured state line and the chips. A leak or an alarm still stands out in red without tinting the whole tile.

## 1.27.0 - 2026-11-15

### Features
- **Rename entities from the visual editor** with the new `names` option (a map of entity ID to label): the Sensors, Lights, Plugs and Environment cards now show an **Entity names** section listing each entity they display, with a text field to override its name — no YAML needed. An empty field keeps the entity's own name, and an inline `name` on an `include` / `entities` item still takes precedence ([#81](https://github.com/juju35/ha-room-card/issues/81), suggested by @mielikki33).

## 1.26.0 - 2026-11-14

### Features
- **Tiles layout** (`layout: tiles`) on the Sensors card, and the zoomed-in view of the Sensors mini card, as on the Lights, Plugs and Environment cards: one large tile per sensor, the size of Home Assistant's Tile card, easier to tap on a phone; `columns` still sets how many per row. In the visual editor ([#79](https://github.com/juju35/ha-room-card/issues/79), asked by @mielikki33).

## 1.25.1 - 2026-11-14

### Fixes
- Visual editor: an `include` item written with a name or an icon (`- entity: switch.kitchen` / `name: Kitchen`) no longer breaks the editor ([#77](https://github.com/juju35/ha-room-card/issues/77), reported by @mielikki33). It shows as its entity in the picker, and keeps its name and icon when entities are added or removed there.

## 1.25.0 - 2026-11-14

### Features
- **Tiles layout** (`layout: tiles`) on the Lights, Plugs and Environment cards, and the zoomed-in view of their mini cards: one large tile per entity, the size of Home Assistant's Tile card (56 px high, 40 px icon, the name over the state), easier to tap on a phone; `columns` still sets how many per row. Tap, drag and hold work as in the compact layout. In the visual editor.
- **Environment card in tiles**: one tile per sensor rather than one mean per kind, named after the sensor, its background coloured by the reading — temperatures from dark blue (under 16 °C) through light blue, green (19–23 °C) and yellow to red (above 26 °C) by default, °F sensors converted.
- `color_thresholds` (YAML only) sets those colours: steps `{below, color}` per kind (temperature, humidity, CO₂…) or a bare list for the temperature, in the sensor's unit; also in the compact layout; `false` turns them off.
- The new texts in the 22 languages; README examples and tiles screenshots (asked in juju35/ha-public-transport#4).

## 1.24.2 - 2026-11-14

### Fixes
- Sensors card, Sensors mini card and Overview: smoke, carbon monoxide and gas detectors (`smoke`, `carbon_monoxide`, `gas`) read *Closed* / *Open*. They now show Home Assistant's own state (*Clear* / *Detected*), with the right icon, and are found in the room without `include`. An active detector is an alarm like a water leak: listed first, red and blinking, and the status names it (*Smoke detected*, *Carbon monoxide*, *Gas detected*), the most serious first. Reported in juju35/ha-public-transport#4.
- The new texts in the 22 languages.

## 1.24.1 - 2026-11-14

### Fixes
- Sensors card and Sensors mini card visual editors: `outdoor` was missing. The editor now offers it, showing the guess from the area name while it is unset and writing it only when changed; its label and help text in the 22 languages.

## 1.24.0 - 2026-11-13

### Features
- **Lights card scenes**: the scenes of the room show under the lights, in a *Scenes* section folded until its title is tapped and folded back by a click anywhere else (or when the card leaves the page). One chip per scene, a tap activates it (`scene.turn_on`).
- **Philips Hue**: Hue scenes with no area of their own are found by their Hue room (`group_name`) when it has the area's name, their names lose the room's name, and a dynamic scene starts with its colours moving (`hue.activate_scene` with `dynamic: true`).
- `show_scenes: false` hides the scenes, `scenes` lists them by hand (scene IDs, or `{entity, name, icon}`), both in the visual editor; the mini card shows them once zoomed in.
- The new texts in the 22 languages.
- README: a *Supported integrations* section (Philips Hue, IKEA TRÅDFRI).

## 1.23.1 - 2026-11-13

### Fixes
- Folding back on a tap elsewhere now works on iOS (Safari and the companion app): a tap on something that is not clickable sent no click to the page, so what a click elsewhere folds (unfolded sections, the detailed view of the mini card, popups) stayed open. The press and the release are caught instead; a slider dragged out of the card and a scroll do not fold anything.
- Leaving the card (another dashboard view, a conditional card hidden) brings it back in its default state.
- A click could do nothing: Home Assistant updates the card several times a second, and a rewrite of the card between the press and the release replaced the element pressed, so that the click was lost. The card is no longer rewritten while a press is in progress; the pending update is drawn right after the click.
- No focus ring after a mouse click or a tap: the focus is kept across updates only for the keyboard.

## 1.23.0 - 2026-11-12

### Features
- `show_title` option (also in the visual editor) hides the header's title on every room card, the status pill and buttons keeping their place, for a card placed under a section heading of its own (asked in juju35/ha-vehicle-card#72).

## 1.22.4 - 2026-11-11

### Fixes
- Sensors and Overview cards: the motion and presence detections of cameras are no longer left out — a room whose only presence sensor is a camera now shows its motion, person and line crossing detections. Pet detections never count; vehicle detections count only in outdoor rooms (*Terrasse*, *Jardin*, *Garden*…, guessed from the area name), and `outdoor: true` / `false` sets it on the Sensors card and in the Overview's `rooms` entries.

## 1.22.3 - 2026-11-09

### Improvements
- Environment card: a tile's tooltip gives the lowest and highest values of its 24 h curve (*Temperature — 21.4 °C · 24 h 19.8 °C – 22.6 °C*): the curve shows the trend but has no scale. A tap still opens the reading's history.

## 1.22.2 - 2026-11-09

### Fixes
- Environment card: the 24 h curve takes the lower half of its tile, under the value and gauge, instead of the whole tile where it crossed the name and the icon.

### Documentation
- The environment screenshots show the 24 h curves: the screenshot harness can now answer the recorder (`ws` option), the environment script with a day of 5-minute means.

## 1.22.1 - 2026-11-09

### Maintenance
- No code change: released again to check the installation from the Marketplace.

## 1.22.0 - 2026-11-09

### Features
- Environment card: each tile draws the last 24 hours of its reading as a faint curve behind it (`show_history`, on by default; also in the zoomed-in mini card). One recorder statistics query (5-minute means) covers every tile and is refreshed at most every 5 minutes; sensors without statistics simply get no curve.

## 1.21.1 - 2026-11-09

### Fixes
- Translations: the cards are defined once the page's language file has arrived (at most 1.5 s; Home Assistant builds a card when its element gets defined), so the first render is already translated instead of English then redrawn; until a language file is in, a missing text reads the English one wherever the card has no fallback of its own.

## 1.21.0 - 2026-11-09

### Performance
- **Translations load on demand**: the bundle keeps English only (322 KB → 157 KB) and each other language is its own `ha-room-card.i18n.<lang>.js` file next to it, fetched the first time a card needs it. Home Assistant loads every dashboard resource on every dashboard, so each page used to download and parse all 22 languages to use one. Until a language file has arrived (a few milliseconds), texts fall back to English and the cards redraw once it is there.

### Maintenance
- Build: `scripts/i18n-split.mjs` splits the built bundle and rebuilds every table from the split files to check them (the build fails on any difference); `src/` keeps every language as before.
- Release: every file of `dist/` is attached. Manual installation copies the translation files too.

## 1.20.0 - 2026-11-08

### Features
- Environment card and mini card: unavailable or unknown sensors are no longer dropped silently but shown as a muted *N unavailable* tile or chip that lists them and opens the first one.
- Lights card: dimming with ← / → updates the bar and the label at once and sends a single brightness call when the key is released or 300 ms after the last step, and a held arrow steps at a limited pace.

## 1.19.0 - 2026-11-07

### Features
- Sensors card and Overview: an unavailable leak or opening sensor is no longer counted as all-clear: the room warns with *N unavailable*, `hide_when_clear` keeps the card shown, and the Overview keeps the room among those needing a look.
- Lights and Plugs cards: from the keyboard, Shift+Enter or the context-menu key opens a tile's details, and ← / → dim a dimmable light by 10 %; the focused tile keeps the focus when the card redraws.
- Powers follow the card's language (*1,2 kW* in French).

## 1.18.0 - 2026-11-07

### Features
- New Lights mini card (`custom:room-lights-mini-card`): the lights of a room on two lines, with how many are on out of the total (*2/4 on*), a button to turn them all off and a zoom to the full Lights card.
- New Plugs mini card (`custom:room-switch-mini-card`): the plugs of a room on two lines, with how many are on out of the total, their power draw (*2/4 on · 1.2 kW*), an optional button to turn them all off and a zoom to the full Plugs card.

## 1.17.11 - 2026-11-04

### Documentation
- README: images and links use absolute URLs, so the screenshots, icons, badges and links display in HACS (relative paths broke there).
- README: screenshots get a display size, so cards no longer show oversized in HACS and on GitHub.

## 1.17.10 - 2026-11-04
### Features
- Added Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek translations (`ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv`, `el`) for every card and visual editor, with *Română*, *Dansk*, *Svenska*, *Български*, *Русский*, *Українська*, *Magyar*, *Slovenčina*, *Čeština*, *Slovenščina*, *Latviešu* and *Ελληνικά* in the editor's language list. Romanian doors and windows take the feminine state (*Deschisă*, *Închisă*).

## 1.17.9 - 2026-11-02
### Fixes
- Mini cards: the header icon keeps its full size (40 px, icon 24 px) in the compact view, like the full card.

## 1.17.8 - 2026-11-01
### Fixes
- Overview: on a narrow card (6 columns of a Sections view, or a phone in a masonry view: up to about 445 px) the title no longer disappears, the status (*Water leak*) is no longer cut down to "…" and the detail button no longer slides out of the card: the header's totals (occupied rooms, lights, plugs) move to a line of their own under the title, power icons included.
- Every card: the status pill shows its whole label (*Ready*, *Water leak*) whenever there is room for it, the title giving way first; the title always keeps a few letters (ending with "…"), and the pill only shrinks with an ellipsis when the room really runs out, instead of pushing the buttons out. On a card of 260 px or less (6 columns on a phone) the pill moves to a line of its own under the title, where its whole label fits (*Włączone: 4 · 1.3 kW*, *Za wilgotno +2*). Below 200 px the status shows as its coloured dot, its text kept in the tooltip and for screen readers.
- Mini cards: the smallest width in a Sections view is now 6 columns (was 4: about 104-121 px on a phone, where the zoom button left the card). Zoomed in on a phone, the full card's header uses the mini badge size and leaves out its side chip (presence, shown on its tile anyway), so the title, status and zoom button fit.
- Mini cards: a long sensor name in a chip now ends with "…" inside the card instead of being cut off at its edge.
- Sensors, lights, plugs and environment cards: a reading is never cut any more (*1,380 ppm*, *24.6 °*, *Open for 12 min*): on a narrow tile it goes on to a second line, and a card of 260 px or less (6 columns on a phone) shows one tile per row; under 200 px the environment tiles also drop their icon.
- Overview and environment overview: on a card of 260 px or less (6 columns of a Sections view on a phone) the rooms show one per row, whatever the `columns` option, and at most two per row up to 340 px: the room name no longer drops to a letter (*B…*) and the power or CO₂ chip (*1.2 kW*, *1,380 ppm*) no longer runs out of its tile. A room's state (*Water leak*, *Too humid +1*) wraps between its words instead of being broken inside them (*Pr|es|en|ce*); a word too long for its line ends with "…".
- Overview and environment overview: in a wrapper sized by its content (layout-card, button-card, a grid's `auto` column) the card no longer shrinks to a sliver. Every card shrinks with its column in a grid card, a horizontal stack or a layout-card `1fr 1fr` grid, wrapped or not, instead of overflowing it.
- Focus: after the plugs confirmation opens or the zoom button is redrawn, the focus moves without scrolling the dashboard.
- Serbian: counts now use the right form for 1, 2-4 and 5+ (*2 uključene*, *5 uključenih*, *Isključiti ove 2 utičnice?*) instead of "uključeno/ih"; a light's state is neuter (*Uključeno*, like *svetlo*); the editors' exclusion lists read *Izostavi …* rather than "… za isključivanje" (which read as "to turn off").

### Maintenance
- CI: Biome 2.6.4 for the pre-commit hook, `biome.json` and the Lint workflow.
- Screenshots: the `ha-icon` stand-in takes its display from a `:host` rule, like Home Assistant's, so the cards' rules hiding an icon apply in the captures.
- Changelog: 1.17.5 is dated 2026-11-01, the day it was released.
- Screenshots: a capture or an animation is only rewritten when its decoded pixels change (PNG and GIF bytes vary from one run or machine to the next), and the GIFs use a fixed palette and ordered dithering, so an unchanged picture no longer shows up as a change to commit.
- Tests: every card is rendered in Chromium (when installed) in an inline-block, a grid's `auto` column and a `1fr 1fr` grid at 320, 360 and 500 px, directly and wrapped in a `<div>`; the screenshot comparison is checked on every colour channel, not only the alpha.

## 1.17.7 - 2026-11-01
### Features
- Added Italian, Dutch, European Portuguese and Polish translations (`it`, `nl`, `pt`, `pl`) for every card and visual editor, with *Italiano*, *Nederlands*, *Português (Portugal)* and *Polski* in the editor's language list. `pt-BR` uses the European Portuguese texts.

## 1.17.6 - 2026-11-01
### Features
- Serbian translations, in Cyrillic (`sr`) and Latin (`sr-Latn`) script, for every card and visual editor, with both options in the editor's language list. Serbian translations by @cpmarexel2f (#35)

### Fixes
- Language: a full language tag the cards have is now used as is (`sr-Latn` when Home Assistant is in Serbian Latin), else its base language (`fr-FR` → `fr`, `de-CH` → `de`), else English.

## 1.17.5 - 2026-11-01
### Fixes
- Overview: the room details (Sensors, Lights, Plugs) are now separated by a line; in Home Assistant the three cards ran together with no visible separation.

### Maintenance
- Overview: the plain-list fallback for the room details (meant for a missing room card, which the bundle always ships) is removed, with its unused translations.
- Screenshots: the `ha-card` stand-in honours the `--ha-card-*` variables like Home Assistant's, so the room-details captures show what the dashboard draws.
- CI: one Biome version (2.6.3) for the pre-commit hook, `biome.json` and the Lint workflow, which now reads it from `.pre-commit-config.yaml`.

## 1.17.4 - 2026-10-29
### Fixes
- Visual editors: the help text of *Rooms* on the Environment overview now mentions the per-room `thresholds`, and the help text of *Entities* on the Plugs card mentions `power` (the entity of the plug's power sensor), two keys the cards already read but the editor did not tell about.

## 1.17.3 - 2026-10-29
### Fixes
- Environment overview: the header's average temperature no longer mixes °C and °F when rooms report in different units (e.g. one thermometer shown in °F): each room's temperature is converted to Home Assistant's unit system (or, if unknown, to the first room's unit) before the mean, so 70 °F and 20 °C average to about 20.6°, not 45°.

## 1.17.2 - 2026-10-29
### Fixes
- Overview: the confirmation opened from the room details' Plugs card (with `plugs_off_button: true`) now shows the room's current power, instead of the power it drew when the room was unfolded.
- Overview: a door or window sensor added to an idle room now switches the header and the room tile from "All quiet" to "All closed" (and back when removed) at once, instead of at the next visible change.

## 1.17.1 - 2026-10-29
### Fixes
- Environment overview: in the compact view, the header's average temperature and humidity (and the room count) froze while only hidden, comfortable rooms changed; they now follow every room.
- Environment cards: sensors of one kind reporting in different units are no longer averaged together: a VOC sensor in µg/m³ and one in ppb make two readings, each on its own scale, and a °F thermometer is converted before being averaged with a °C one.
- Overview: with `plugs_off_button: true`, the turn-everything-off pill of the room details' Plugs card now asks for the same confirmation as the header's plugs chip, instead of turning the plugs off at once.
- Plugs: a power sensor that had no state yet when the dashboard opened (integration still loading after a restart) is now picked up as soon as it reports, instead of after the next entity registry change.
- Visual editors: switching the language now translates the field labels and help texts too, not only the select options.
- Sensors card: the "since" labels (*5 min*, *2 h*…) now move every minute, even when no state changes.
- Translations: Spanish light tiles say *Encendida* / *Apagada* (feminine, like the header's "1 encendida"); Spanish "indicador de estado" and "conmutador de red", German day abbreviation "Tg.".

### Maintenance
- CI: the Screenshots workflow checks out fork pull requests safely, fails clearly when its apt installs fail three times, and re-runs on `package.json` / `package-lock.json` changes; the `playwright` range matches the lock.
- CHANGELOG: every section is dated.
- Overviews: the room tap, the open room's fold / unfold and the outside-click folding are shared by the Overview and the Environment overview (one `rcRoomsPanel` mixin) instead of duplicated; same behaviour, now tested for both.
- CI: the screenshots commit, pushed with `GITHUB_TOKEN` (which starts no `pull_request` run), now re-runs Lint, Validate and HACS on the pull request branch through `workflow_dispatch`.

## 1.17.0 - 2026-10-28
### Changes
- German and Spanish translations: every card (sensors, lights, plugs, environment, overviews) and its visual editor now speak German (`de`) and Spanish (`es`), picked from the Home Assistant language or forced with `language: de` / `language: es`; **Deutsch** and **Español** join the editor's language selector. In Spanish, doors and windows take the feminine state (*Abierta* / *Cerrada*), as in French.

## 1.16.1 - 2026-10-28
### Fixes
- Environment overview editor: the **exclude** field only listed the first sensor of each averaged reading; it now lists every sensor behind the reading, so a second thermometer skewing a mean can be excluded from the editor.
- Press and hold: a card removed mid-press (dashboard change, view switch) no longer opens a more-info dialog 500 ms later.

### Maintenance
- Shared helpers for the power-sensor lookup (now memoized per entity registry instead of rescanned on every render), the `navigation_path` wiring, the mini cards' zoom button and the overviews' room grid; shared editor strings move to the common i18n table.
- README: new **Animations** section with three GIFs (open sensors blinking, water-leak badge pulsing, drag-to-dim), and the manual HACS install path updated for HACS 2.
- CI: releases are gated on the tests, a new **Screenshots** workflow refreshes the README images, `hacs/action` is pinned on a release tag, and the unused ruff tooling is gone.

## 1.16.0 - 2026-10-26
### Fixes
- Overview: on a room both leaking *and* with a single opening, the tile's openings chip always used the plural i18n key `open_many`, showing "1 ouvertures" in French instead of "1 ouverture". The key is now chosen by count (`open > 1 ? open_many : open_one`), as everywhere else in the code.

## 1.15.0 - 2026-10-26
### Changes
- Header icon sized like the other ha-* cards: the round badge of the full cards and the overviews grows from 36px to 40px with a 24px icon; the mini cards keep their 32px badge, with a 20px icon.
- Mini cards (sensors and environment): the room name is 16px / 500 / 1.25 like the full cards' title (it was 14px on an 18px line); a long name still ends with an ellipsis.
- Header spacing like the other ha-* cards: the tiles start 8px under the header (it was 10px on the sensors, lights, switch and environment cards), and the mini cards' badge sits 12px from the top-left corner (it was 8px / 10px, centred on the row).
- Overview: the **Turn off** button of the plug confirmation is tinted with the primary color instead of filled.

## 1.14.1 - 2026-10-25

### Fixes
- Environment cards: the noise thresholds were too low — normal conversation or the TV made a room *Noisy*. A room is now noisy from 70 dB (vacuum, loud TV) and very noisy from 85 dB (where long exposure harms hearing): `[70, 85]` instead of `[55, 70]`. Set your own with `thresholds: { noise: [...] }`.
- Environment cards: outdoors (*Terrasse*, *Jardin*, *Balcon*…), noise is information only, like temperature and humidity: street noise no longer makes a terrace *Noisy*, unless you set `noise` thresholds.

## 1.14.0 - 2026-10-25

### Changes
- Visual editors: every option of every card is now in its editor. A folded **Advanced** section holds the `language` (Automatic, English, Français) and, edited as YAML, `entities` (room cards), `thresholds` (Environment cards) and `rooms` (overviews).
- Sensors and Sensors mini cards: `navigation_path` (tap the title to open a dashboard) in the editor, as on the other room cards.
- Mini cards: `columns` in the editor (columns of the zoomed-in view); Environment mini: `show_gauge` too.

### Fixes
- Environment cards: an outdoor area (*Terrasse*, *Jardin*, *Balcon*, *Patio*, *Extérieur*, *Terrace*, *Garden*, *Balcony*, *Outdoor*…, found from its name) no longer shows *Too cold* at 15 °C: its temperature and humidity are information only, unless you set `thresholds` for them.

### Maintenance
- Tests checking that each editor offers every option of its card, and the outdoor areas (58 tests in all).

## 1.13.0 - 2026-10-25

### Changes
- Every card with a zoom or detail button — Sensors mini, Environment mini, Overview, Environment overview — goes back to its compact view on a click anywhere else, as an unfolded room already did. Clicks inside the card or in a dialog opened from it (more-info) leave it as it is.

## 1.12.0 - 2026-10-25

### Changes
- Overview and Environment overview: only the rooms needing attention show — something open, on or detected on the Overview, a reading out of the comfort range on the Environment overview. A **detail** button at the top right shows every room, and back. `zoom: false` shows every room, always, with no button.
- The `only_active` (Overview) and `only_alerts` (Environment overview) options are gone: the default view does what they did; left in YAML, they are ignored.
- Environment overview: the header averages always count every room, even the ones not shown.

## 1.11.0 - 2026-10-25

### Changes
- Sensors mini card: the compact view only shows what needs a look — open, leaking or detecting sensors. Quiet sensors show once zoomed in, so a quiet room is a single line.
- Sensors mini card: no more `only_alerts` option (it is what the compact view does); an `only_alerts` left in its YAML is ignored. The Environment mini card is unchanged: every reading, with `only_alerts` as before.

## 1.10.0 - 2026-10-25

### What's new
- New **Sensors mini** card (`custom:room-sensors-mini-card`): the sensors of a room on two lines — room badge, title and status, then one chip per sensor (a plain icon when quiet, a tinted pill with its name when open, leaking or detecting) — with the same zoom button to the full Sensors card. Same options as the Sensors card, plus `zoom`.
- Environment mini card: a zoom button (top right) switches the card to the full Environment card — tiles, comfort words and gauges — and back. On by default; `zoom: false` removes it (also in the visual editor). `columns` and `show_gauge` shape the zoomed-in view. Zoomed in, a mini card shows every sensor or reading: `only_alerts` and `hide_when_clear` only apply to the compact view.

### Maintenance
- The mini cards share their layout, chips and zoom in `shared.js` (`rcMini`); tests for both (51 in all); the screenshot script clicks like a mouse, so no focus ring is left in the shots.

## 1.9.1 - 2026-10-25

### Fixes
- Environment cards: a bathroom, shower room or laundry (found from the room name) no longer shows *Too humid* at 61 %: humidity there is a warning from 70 % and an alert from 80 % (`[25, 35, 70, 80]`), unless you set your own `humidity` thresholds.

### What's new
- Environment overview: `thresholds` per room in `rooms` (`- area: cellar` / `thresholds: { humidity: [30, 40, 75, 85] }`), on top of the card's; the unfolded room uses them too.

## 1.9.0 - 2026-10-25

### What's new
- New **Environment overview** card (`custom:room-environment-overview-card`): one tile per room with environment sensors, coloured by the reading that needs a look first, with its temperature, humidity, CO₂ and any reading out of range; the header counts the rooms to check and shows the home's average temperature and humidity. Tap a room to unfold its Environment card. Options: `columns`, `sort`, `only_alerts`, `thresholds`, `exclude_areas`, `exclude`, `rooms`.

### Changes
- Environment cards: several sensors of the same kind in a room now make one reading, their mean, instead of one tile each.
- Environment cards: unavailable and unknown sensors are ignored (left out of the mean; a kind with no sensor left is not shown).
- Environment cards: the CO₂ label is written *CO2*, the subscript ₂ being missing from some fonts.

### Maintenance
- Room icons, room sorting, the room grid and the editor fields shared by both overviews moved to `shared.js`; tests for the means and the new card (44 in all) and its screenshots.

## 1.8.0 - 2026-10-25

### What's new
- New **Environment** card (`custom:room-environment-card`): temperature, humidity, CO₂, PM2.5, PM10, VOC, air quality index, noise and light level of a room, compact tiles with the value and a thin gauge, plus a comfort word when the reading is off. The header pill names the reading that needs a look first (*Ventilate*, *Too humid*, *Too cold*…), coloured from blue (cool) to red. Comfort thresholds can be set per kind (`thresholds`), °F and ppb sensors are handled; `only_alerts` keeps only the readings outside the comfort range. Same look, discovery rules and visual editor as the other room cards.
- New **Environment mini** card (`custom:room-environment-mini-card`): the same readings on a single line — room badge, title and status, then one chip per reading (icon and value), tinted only when the reading needs a look.

### Maintenance
- The include picker of a card can be narrowed to the entities it accepts (only environment sensors on the Environment card); tests for the new cards (40 in all) and its screenshots.

## 1.7.1 - 2026-10-25

### Fixes
- Overview: with a room unfolded, a double click on OK in the "Turn all plugs off" popup no longer also toggles the light, plug or sensor of the room details lying under the button.

### Maintenance
- Test for that case (28 in all); duplication checks run on Node 22.

## 1.7.0 - 2026-10-24

### Changes
- Overview: the "Turn all plugs off" button (`plugs_off_button`) now asks for confirmation in a small popup at the top of the card, listing every plug it will turn off with its room and power draw. OK turns them off; Cancel, Escape or a click outside does nothing. The lights button still turns the lights off at once.
- Overview: the plugs button has its own icon (`mdi:power-plug-off`) instead of the power icon of the lights button, and both header buttons are easier to tap (32 px tall hit area, same look).
- Overview on a narrow card (340 px or less): tighter header spacing and the small power icons of the header buttons are hidden, so nothing overflows.

### Fixes
- A tap on a header button is no longer lost when a plug's power reading changes during the press.
- A double click on OK in the confirmation popup no longer also hits the header or the room tile underneath.
- Pressing a tile and sliding off it cancels the press: no more-info, no toggle.
- A new `language`, `presence`, `exclude` or `plugs_off_button` set in the editor reaches the room cards already unfolded in the Overview.
- An Overview removed from the page in the middle of a press on its header no longer stays frozen once shown again.

### Maintenance
- Tests for the header buttons and the confirmation (27 in all); the screenshot script renders each capture in its own page, and the overview screenshots show the new plugs icon; lockfile synced and the duplicate-code check ignores test folders.

## 1.6.0 - 2026-10-24

### What's new
- Overview: `plugs_off_button` turns every plug off from the header, like the lights: the plugs chip becomes a button (with a power icon) that turns off every plug the card counts, and the Plugs card of the room details gets its turn-everything-off pill. Off by default, since a plug may feed a camera or a network switch: leave those out with `exclude`. In the visual editor: *“Turn all plugs off” button*.

## 1.5.0 - 2026-10-24

### Fixes
- A tap on a tile is no longer lost when the card updates between press and release (frequent on the Plugs card, whose tiles show the live power), and it no longer opens more-info by mistake.
- The Overview counts the same sensors as the Sensors card it unfolds: a door or window sensor flagged as diagnostic now shows on the room tile too.
- The Overview passes its `language` to the room cards shown in its details.
- The Overview no longer folds when you click inside the more-info dialog, and its plain list (no room card installed) refreshes when a sensor changes, for example when it becomes unavailable.
- Holding Enter on a tile no longer toggles it repeatedly, and a header with `navigation_path` can be reached and opened with the keyboard.
- A failed service call no longer leaves an error in the browser console (Home Assistant still shows its own message).
- Card size in masonry dashboards counts only the tiles shown with `only_on` / `only_alerts`, and is 0 when the card is hidden.

### Changes
- Faster updates: rooms and entities are looked up again only when the entity, device or area registries change, not on every state change, and the visual editor no longer rebuilds its form on every update.
- README: the sliding-door icon rule is described as it works (`porte_fenetre`, `baie`, `sliding` or `patio` in the entity ID); the behaviour itself is unchanged.

### Maintenance
- Shared code for the four cards (translations, editors, Lights/Plugs drawing, status line); no visible change.
- CI: actions pinned by commit SHA, read-only token permissions, Dependabot for GitHub Actions, duplicate-code annotations, and a `node --test` suite run on every push.

## 1.4.0 - 2026-10-24

### Changes
- Same compact header as the other ha-* cards: 36 px icon, 16 px title, 12 px card padding; medium weight for titles, pills, chips and room names.

### Maintenance
- README follows the common plan: Features, Configuration, Screenshots and How it works, with one sub-section per card.

## 1.3.0 - 2026-10-24

### What's new
- Overview card: tapping the lights chip of the header turns every light the card counts off (excluded rooms and entities stay as they are). On by default, `all_off_button: false` turns it into a plain counter again.

## 1.2.2 - 2026-10-24

### Fixes
- Sensors and Overview cards: *All closed* only when the room or home has door or window sensors; with only leak or presence sensors the status reads *All quiet*.

## 1.2.1 - 2026-10-24

### Fixes
- Overview card with *Hide idle rooms*: when every room is idle, the card shrinks to its header instead of saying no room was found, and the header says *All closed* again when the home has door or window sensors.

## 1.2.0 - 2026-10-24

### What's new
- `exclude` on the Overview card: entities left out of the tiles, the header totals and the room details (the Sensors, Lights and Plugs cards unfolded for a room get the same exclusions). The visual editor offers the entities the card counts in the rooms it shows, plus the ones already excluded.

## 1.1.0 - 2026-10-24

### What's new
- `include` on the Sensors, Lights and Plugs cards: entities added to the ones found in the room, from another room, without a room, or not recognised by the discovery (a switch that is not named as a plug, say). Each item is an entity ID or `{entity, name, icon}`, like in `entities`. A card can also be made of `include` alone.
- The visual editors have an *add* list next to the *exclude* one: it offers the entities of the card's domains (binary sensors, lights and switches, or switches) that the card does not show yet, configuration entities left out.

## 1.0.1 - 2026-10-24

### Changes
- Smarter exclude lists in the visual editors: the Sensors, Lights and Plugs cards only offer the entities they find in the chosen room, with their own rules (sensors of the right kind without the camera detections, lights without light groups, plugs without light switches); the Overview card only offers the rooms it finds. Entities and rooms already excluded stay in the list. The exclude list appears once a room is chosen.

## 1.0.0 - 2026-10-24

First release of **ha-room-card**: the room cards in a single HACS download.

### What's new
- Four cards in one file, `ha-room-card.js`: `room-overview-card`, `room-sensors-card`, `room-lights-card` and `room-switch-card`. The card types are unchanged, so dashboards using the former room-sensors-card, room-lights-card or room-switch-card repositories keep working.
- **Overview** (new): one compact tile per room, coloured by what matters most (leak, open, presence), with chips for the lights and plugs that are on and the power drawn; header with the home status and totals; tap a room to unfold its Sensors, Lights and Plugs cards at the top of the card, tap again or anywhere else to fold it back. `rooms` for the order, names, icons or a `navigation_path`, `exclude_areas`, `only_active`, `sort: state`.
- **Sensors**: leak, door, window, opening and presence sensors of a room (from room-sensors-card 1.1.2): open sensors first with how long they have been open, presence in blue, camera detections left out; `only_alerts`, `hide_when_clear` (hidden only when everything is closed and dry and nobody is there), `presence`, `blink`.
- **Lights**: lights and light switches of a room (from room-lights-card 1.0.1): tap to toggle, drag to dim, hold for details, colour and brightness on the tile, turn everything off from the pill.
- **Plugs**: smart plugs of a room with their power draw (from room-switch-card 1.0.1): tap to toggle, hold for details, total power in the header, optional turn-everything-off.
- Same visual editor options wording on every card, labels in English and French, light and dark themes.
