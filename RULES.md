# Icon set rules

The set has three kinds of drawing, and each has its own rules:

- **Pictograms**: one idea in one colour, readable at 24 px. They stand for an entity, a feature, a reading or a state. Most of the set is pictograms.
- **Motion**: a few pictograms move while what they stand for is active. Motion adds to a pictogram and never replaces it.
- **Device artwork**: a drawing of a physical device in two tints of its main entity's colour, for the device card and device page.

Each rule says how it is enforced: **lint** means `build.py` fails the icon, **build** means `build.py` or the shared stylesheet applies it automatically, **by eye** means nothing checks it and it is judged in the preview.

## Pictograms

The 24 px icons, in a filled and a stroked variant. Everything else in the set builds on them.

### Goal

- Redraw every Material Design Icons (MDI) concept under these rules. Keep the MDI name and meaning; do not trace the MDI outline. (by eye)
- Every icon ships in two variants built from the same skeleton: **filled** (primary) and **stroked** (secondary). (build)

### Canvas

- Canvas is 24 x 24 px, `viewBox="0 0 24 24"`. (lint)
- Paint stays inside 2..22, a 20 px live area with 2 px padding. (lint)
- An icon may reach 1 px into the padding (1..23) when it would otherwise look too small. Mark it with `data-overflow="reason"`. Never paint within 1 px of the canvas edge. (lint)
- Keylines keep optical size equal: circle 20, square 18 x 18, portrait 16 x 20, landscape 20 x 16. Record the one used in `data-keyline`. (by eye)

### Coordinates

- Every coordinate, size and radius in an authoring file is a whole number. Use `data-exceptions="reason"` when a half pixel is unavoidable. (lint)
- Arcs are circular and their centre lands on a whole pixel, so only quarter arcs, half arcs and 3-4-5 arcs are possible. (lint)
- Stroke width is 2 or 4. In the stroked variant only 2 is allowed; 4 is for building filled masses. (lint)
- Prefer horizontal, vertical and 45 degree segments. (by eye)

### Primitives

- Allowed elements: `rect`, `circle`, `line`, `polyline`, `polygon`, `path`, plus `g` and `mask` for cut-outs. (lint)
- Paths use only `M L H V A Z`, absolute. No Bezier commands. (lint)
- `stroke-linejoin` and `stroke-linecap` are `round` on the root. (lint)
- Colour is `currentColor`. Inside a `mask`, `#fff` and `#000` are allowed and nothing else. No gradients, opacity, filters or transforms. (lint)
- A mask holds one white 24 x 24 rect and then only black shapes. White painted back over a cut is ignored by the build; draw the island as a normal shape after the masked group (the hub in `pump`). (lint)

### Corners

- No sharp convex corners on the outer silhouette. (build reports them as a note)
- Authoring files are drawn for a corner radius of 2 px on large parts and 1 px on small parts. (by eye)
- Rectangles are rounded with `rx`. An `rx` above 2 means a pill and stays a pill. (build)
- A filled shape that is not a rectangle is drawn inset by the radius with a same-colour stroke of twice the radius. (build)
- A stroked polygon gets rounded centreline corners from `data-r`. Plain joins only round the outside by 1 px. (build)
- The radius is a build setting, 4 px by default: `uv run build.py --radius N` re-renders the whole set. Rectangles and filled shapes scale with it. A pointed or thin filled shape that would lose more than a tenth of its area keeps the 2 px radius it was drawn with, and 2 px lines cannot get rounder than fully round. (build)
- A body under about 10 px on a side uses `rx="1"`: with `rx="2"` it ships as a pill or a circle (small screens, tiles, columns, a box that a ribbon cut splits). A box that must stay a box is clearly oblong, by 3 px or more. (by eye)
- A solid triangle is at least 6 x 3 px in the authoring file and sawtooth detail at least 5 px deep, or the shipped radius turns them into dots and scallops. (by eye)

### Filled variant

- Built from solid masses. Detail is cut out as negative space, not drawn as extra lines. (by eye)
- A cut-out is never smaller than 2 x 2 px. (lint)
- Avoid large blobs and avoid slivers thinner than 2 px. (by eye)
- Two cut-outs that should read as two things keep a 2 px wall between them. Two small round cut-outs side by side read as eyes: make paired windows 5 x 5 px or larger, or one wide band. (by eye)
- A large, plain, rounded mass may carry one glint: a short 2 px dash cut out near its edge, about 3 px long and angled to follow the curve (the bulb, the water drop, the shield). It goes bottom left by default (the water drop, the shield). It goes top right only when bottom left would run into the off slash (the bulb). It never goes bottom right, where a badge would cut it away, and it is left out when it would crowd other detail, as in `shield-check`. The stroked variant draws the arc as a line only where it keeps a clear gap to the outline; the stroked water drop is too small for one. (by eye)

### Stroked variant

- Same skeleton and proportions as the filled variant, `fill="none"` on the root, 2 px strokes. (lint for the attributes, by eye for the proportions)
- An icon that is just strokes (close, plus, check, chevrons, arrows, reload, chart-line, wifi, snowflake, sleep) is the same drawing in both variants: 2 px lines, with nothing to fill. It has one authoring file, `icons/<name>.stroked.svg`, and the build uses it for the filled set too. (build)
- A part that is a cut-out in the filled variant is an outlined compartment or a line in the stroked variant, and it means the same thing in both (the cut in a thermometer is the mercury in both). A closed stroked shape keeps an interior of 2 px or more in both directions; if it cannot, enlarge the part in both variants or draw it solid. (by eye)
- When a filled drawing built from masses and its stroked drawing built from lines disagree, ship the line drawing as a strokes-only icon. (by eye)

### Spacing

- A gap between two parts, or a cut-out, is never under 1 px. 2 px is preferred between major parts. (lint for 1 px)
- No double roundings: a small part must not be a round-capped stroke sitting right against another stroke (the battery terminal). Merge the two into one shape or leave a clear gap. (by eye)

### Readability

- Silhouette first: the icon reads from its outer shape alone. (by eye)
- One idea per icon. (by eye)
- Consistent optical weight against the plain circle and square. (by eye)
- Optical, not geometric, centring for asymmetric shapes. (by eye)
- Face forward and flat; no perspective. (by eye)
- Two icons never differ by a 1 px detail only. (by eye)
- Before drawing a name, look at the same concept already in the set (`export` and `logout`, `feather` and `leaf`, `beer` and `cup`), and check a level, phase or signal series side by side. Two names must not ship the same drawing. (by eye)
- Check for accidental faces and symbols: a ring over an arc or two dots in a rounded body is a face, a centred diagonal through a circle is "prohibited", a disc with a hole and a thin arm is a turntable, a symmetric arch on a box is a padlock. Add a mount, move the part off-centre, or keep one asymmetric feature of the real object. (by eye)
- Judge at 24 px, light and dark, next to neighbours. (by eye)

### Modifiers (plus, minus, check, alert, lock, off)

- Each modifier has one fixed glyph, size and position across the set. (build)
- A modifier badge may sit 1 px into the padding, so paint may reach 23. (lint allows it)
- The cut that makes room for a badge hugs the badge, with a 2 px gap at the closest point. It never takes a whole corner out of the base. (build)
- The off slash lies over the icon. On its lower-left side it merges with the base; only its upper-right side is cut back, by about 2 px. (build)
- A cut-out keeps a 2 px wall to a badge cut. The part of a cut-out that comes closer is filled in, so a clock or timer keeps most of its hands. If less than half of the cut-out would be left, or less than 2 x 2 px, it is filled in completely and the build flags the icon. Filled variant only. The off slash is the exception: it is meant to cross the icon, cut-outs included. (build)
- A badge cut must not leave sharp corners. Corners and line ends created by the cut are rounded. (build)
- A cut never takes under 1 px² from any part of the icon. This is judged per piece: where the cut would only graze a part (the edge of the head in `account-lock`), that part is left whole, and the cut still applies where it takes a real bite. (build)
- A badge cut must not nick the base. If it removes between 1 and 4 px² of the base, the icon is flagged and needs its own drawing. (build warns)
- A piece that a cut splits off or whittles down to under 8 px² (a 2 px line shorter than 4 px) is too small to read and is removed. Parts the cut never touched are kept, however small. (build)
- A pinhole under 1 px² that a cut leaves behind is filled in. (build)
- A suffix is only a modifier when it means one. `toggle-switch-off` is a state, so it gets its own drawing. (by eye)
- The badge keeps its corner. When it would cover the part that identifies the icon (the handle of the magnifier in `magnify-plus`), that part is moved or mirrored in its own drawing so both stay visible. (by eye)
- When a line of the icon runs parallel to the off slash and would vanish into it (the arrowhead in `download-off`), the icon gets its own drawing, with that part clear of the slash. (by eye)
- The same goes for an arrowhead in the bottom right quadrant, a main stroke that runs top left to bottom right (the phone handset), and short parallel lines right of a body (airflow): the derived `-off` loses them, so it gets its own drawing. (by eye)
- When the build cannot make a derived icon work, draw it: add `icons/<name>.filled.svg` and `icons/<name>.stroked.svg`. A drawn file always wins. (build)
- A drawing in `icons/` is generated unless a person drew or edited it. Then its root carries `data-made="hand"`, and the preview lists it as hand-drawn instead of generated. (build)

### Reuse

- An icon that reuses another icon records it. Derived icons record their base and modifier automatically; drawn ones list them in `data-uses="name:role"`, with roles `base`, `badge` or `cutout`. The relationships are written to `dist/relations.json`. (build)
- A second element that is not a modifier (clock, cog, search, remove, ...) uses the one shared glyph, size and cut for that element across the set, and a badged icon copies the shrunk base its siblings already use (`car-clock`, `car-cog`). A glyph shown on a screen (`monitor-*`, `television-*`) sits centred in the screen as a cut-out instead. (by eye)

### Waivers

- A rule can be knowingly switched off for one icon after it has been reviewed. The waiver goes in `waivers.json` as icon, rule and reason. A waived rule no longer fails the build; it shows on the icon as a note, in the preview's Issues view under "Waived", and as the filter "A rule is waived for this icon". (build)
- Rules that can be waived: `gap` (a gap or cut-out under 1 px), `small` (a cut-out or fragment under 2 x 2 px), `bounds` (paint outside the live area), `nick` (a badge cut that only nicks the base), `filled-cutout` (a cut-out lost to a badge).
- Current waivers: `flash-off`, `star-off`, `lightbulb-off` and `lock-off` for `gap`, where the off slash leaves a narrow pocket; `map-marker-minus` for `nick`. Pending review: `robot-off`, `account-voice-off`, `cube-off` and `gift-off` for `gap` (off slash), `water-percent` and `water-percent-alert` for `gap` (the stroked % sign).

### Pictogrammers metadata

- Every icon keeps its MDI name, and with it Pictogrammers' own record: categories, search aliases, author and the version it was added in. The build copies these from the MDI package into `dist/metadata.json`; they are never edited by hand. (build)

### Home Assistant tags

- Every icon records where Home Assistant uses it: the domains it is the default icon for, device classes, states, actions, triggers and conditions, how many integrations use it, and whether the frontend uses it directly. `ha_tags.py` reads this from Home Assistant core's `icons.json` files, `"mdi:…"` strings in core Python (tagged `code`), and the frontend's `mdi*` imports and `"mdi:…"` strings, and writes `ha-tags.json`. Every name core or the frontend hardcodes is built, so its derived variants are too; the build copies it into `dist/metadata.json` under `home_assistant`. The tags are never edited by hand; rerun the script after a Home Assistant release. (build)
- An `-outline` name that is an alias passes its tags to its base icon. (build)

### Outline names

- An MDI `-outline` name is not an icon of its own. It is the stroked variant of its base and is listed in `dist/outline-aliases.json`. Draw it only when it means something different. (build)

### Display

- In a tile card the icon is shown at 32 px in a 40 px container. 32 sits on the 4 px grid and is pixel-exact on 3x screens; 34 is never pixel-exact. (by eye)

## Motion

An animation of a pictogram, shipped next to the static icon as `animated/<name>.<variant>.svg`. It is still an experiment.

### When it moves

- The main body of an icon is always visible. An icon never fades, slides or scales in as a whole. (by eye)
- Only parts move, and the movement says what the thing does: fan blades spin, wifi waves light up, a bell swings. (by eye)
- Motion is for an active state. An idle icon stands still. (by eye)
- The static icon must be complete on its own; motion never carries the meaning alone. (by eye)
- Use the animated file only while the thing is actually happening (a fan that is on, a bell that is ringing); otherwise use the static icon. (by eye)
- Motion stops when the viewer has asked for reduced motion. (build)

### How it is built

- Parts that move are marked in the authoring file with `data-anim`, and the root describes the movement in `data-motion`. The keyframes live in the preview template. (build)
- A part marked `data-anim="still"` is the resting version of something that moves: it shows in the static icon and steps aside while the icon is animated (the bulb's short shine, replaced in motion by an arc that grows along the edge). (build)
- A part that only exists while the icon moves (the charge level in `battery`) is marked `display="none"`, so the static icon and the built path never show it. (build)

## Device artwork

A device is a physical object someone bought and put somewhere, so it gets a drawing of what it looks like instead of a pictogram. The artwork says which device it is; the pictograms of its entities say what is measured or controlled. The drawings and their stylesheet live in `devices.js`, shared by the preview and `proposals/device-cards.html`.

### Style

- One style only, two tints. Device artwork has no filled or stroked variant. (by eye)
- The view the pictogram uses: centred, flat, never perspective. Most devices face forward; the camera and the smoke alarm are seen from the side because their pictograms are. (by eye)
- The silhouette comes from the pictogram's skeleton: a round thermostat stays round. (by eye)
- No text or numbers in a drawing. A reading belongs to the entity and is written beside the drawing; a display shows the pictogram of what it measures. (build)
- Round joins and caps, no sharp corners. (build)
- No background or container behind a drawing, like an app tile: in Home Assistant a shape with a background is something you click. (by eye)
- No effects on top of a drawing, like glow, light cones, airflow or waves round the device: they add detail without saying more, and an effect is a layer any style could add, not a style. The state stays in the device's own parts. (by eye)

### Grid and sizes

- Drawn on a 48 x 48 grid, `viewBox="0 0 48 48"`, shapes listed back to front. (build)
- Devices share one optical size, the pictogram keylines doubled: circle 40, square 36 x 36, portrait 32 x 40, landscape 40 x 32. A small real device (a plug) is not drawn smaller than a big one (a vacuum). (by eye)
- Parts that sit under the device, like the vacuum's side brush, are listed before the body so only what sticks out shows. (by eye)
- Half units are allowed for small detail, so the drawings do not go through the pictogram lint. (by eye)
- 48 px is the smallest size: a device drawing is never shown smaller, not even in a list row. At 32 px the trait of a small device is only a few pixels. The dashboard's device card shows the artwork at 48 px. (by eye)
- Fine detail (grilles, keypads, threads) is marked `detail` and appears only from 72 px, as in a device page header. (build)

### Colour

- No colour per device: there are too many device types for that to carry information. A device takes the colour of its primary entity's domain (`domain` in `devices.js`, with the device class where it changes the colour), so every light is amber and every media player blue. (build)
- On: the outline and the trait in that colour, the body filled with a 22 % tint of it on the panel colour. (build)
- Domains without a colour in Home Assistant yet have placeholders in `DOMAIN`. (by eye)
- The outline is 2 px at every size. (build)
- The drawing always sits on a panel background (`--panel`); marks on the trait are drawn in that colour. (build)

### Main trait

- Exactly one part per device carries the state in solid colour: the part that does the device's job, like the fan's blades, the thermostat's dial or the lock's thumb turn. It is marked `acc`; a trait that is a pictogram (the fan's blades) is marked `light`, and the blind's slats `slat`. (by eye)
- The trait shows the same thing as the primary entity's pictogram. Where it can, it is that pictogram (the fan's blades), and a display shows the entity's pictogram. (by eye)
- Marks on the trait, such as a glyph or socket holes, are marked `mark`. Status lights and small pictogram traits are marked `light`: solid, no outline. (build)
- In a list of the device's entities, the primary entity's pictogram is filled and the others are stroked, matching the solid trait. (build)

### States

- Off: the outline and tint turn a light grey, 40 % of the text colour, and the trait empties, so off differs in shape as well as tone. (build)
- Unavailable: the off drawing at 40 % opacity. (build)
- A device that cannot be off, like the energy meter or the hub, has only on and unavailable. It is marked `noOff`. (build)
- A device with a level shows it in the drawing: the blind's slats close, the curtains draw together, the garage door rolls down, the dimmer's ring and the strip's LEDs fill to the brightness. It is marked `pos` and redraws as the more-info slider moves. (build)
- For an alarm, on is the alarm state: the smoke alarm is on when it detects smoke, and clear is the off drawing. (by eye)
- A moving trait (the fan's blades) turns only while the device is on, and stops when the viewer has asked for reduced motion. (build)

### Which artwork a device gets

- Home Assistant devices have no type, so each drawing names the entities that pick it, its `rule`: one fan entity, or a binary sensor with device class motion. The preview shows it as "Used when". (by eye)
- A device that matches no drawing shows its primary entity's pictogram, as the device row does today. (by eye, proposed)
- Not settled: whether the Matter device type, a field the integration declares, or the entity signature decides, and in which order. See `proposals/device-cards.html`.
- Not drawn yet: dishwasher, fridge, EV charger, solar inverter, battery, garage door, valve, siren, kettle and coffee maker, router, printer.
