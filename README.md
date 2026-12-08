# ha-icons

A redrawn icon set for Home Assistant: every Material Design Icons concept, rebuilt on a 24 px grid in a filled and a stroked variant. The rules are in [RULES.md](RULES.md).

- `icons/` holds the authoring SVGs: generated, unless the root carries `data-made="hand"` because a person drew or edited it. `template.svg` has the drawing guides.
- `build.py` lints them, derives modifier variants (plus, minus, check, alert, lock, off), and flattens everything to single paths.
- `worker/` signs reviewers in with GitHub so they can comment and set an icon's status from the preview. Setup is in [worker/README.md](worker/README.md).

```bash
uv run build.py
```

Output goes to `dist/`: `filled.json` and `stroked.json` (name to path), `relations.json`, `outline-aliases.json`, and `index.html`, the preview.

## Use the icons in another project

Every push to `main` publishes the built icons next to the preview, at `https://marcinbauer-ohf.github.io/ha-icons/`:

- `svg/<name>.filled.svg` and `svg/<name>.stroked.svg`: one file per icon, `fill="currentColor"`, so they take the text colour.
- `animated/<name>.filled.svg` and `animated/<name>.stroked.svg`: the icons with moving parts (fan, bell, lock and others). The animation CSS is inside each file and stops when the user asks for reduced motion. It plays in an `<img>` too, but only takes the text colour when the SVG is inlined.
- `filled.json` and `stroked.json`: every icon name mapped to its single path, for `<path d="…">` in a 24×24 `viewBox`. Their keys are the list of icons.
- `outline-aliases.json`: MDI `-outline` names mapped to the base icon whose stroked variant replaces them.

```html
<img src="https://marcinbauer-ohf.github.io/ha-icons/svg/lightbulb.filled.svg" width="24" height="24" alt="">
```

### For agents

- **Names are MDI names.** `mdi:lightbulb` is `lightbulb`; drop the `mdi:` prefix.
- **Check before use.** An icon exists if its name is a key in `filled.json`. An `-outline` name maps through `outline-aliases.json` to its base, and you use the base's stroked variant. Anything else is not drawn yet: fall back to MDI, never show nothing.
- **Variant by state.** Filled when the entity is active (on, open, playing), stroked when inactive. Colour comes from the host's state colour via `currentColor`.
- **Animated only while running.** Use `animated/<name>.<variant>.svg` only while the device is actually doing the thing (a fan that is on, a bell that is ringing), if the file exists; otherwise the static icon. Inline the SVG if it needs the text colour.

The preview compares against MDI and against Google's [Material Symbols](https://fonts.google.com/icons) Rounded (filled or outline, following the variant) when the originals are present. A Material Symbol is matched on the MDI name or one of its Pictogrammers aliases, so only part of the set has one. Fetch them once:

```bash
mkdir -p vendor/mdi && npm pack @mdi/svg --pack-destination vendor && tar -xzf vendor/mdi-svg-*.tgz -C vendor/mdi --strip-components=1
```

```bash
mkdir -p vendor/material-symbols && npm pack @material-symbols/svg-400 --pack-destination vendor && tar -xzf vendor/material-symbols-svg-400-*.tgz -C vendor/material-symbols --strip-components=1
```

Icon names and concepts come from [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache 2.0). The drawings are new.
