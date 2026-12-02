# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = ["skia-pathops", "resvg-py"]
# ///
"""Lint a few icons and render them to one PNG, without touching dist/.

Run: uv run check.py [--out sheet.png] name [name ...]
  Each name is checked together with every modifier variant of it that Home Assistant wants
  (name-off, name-plus, ...). Errors are printed as "name: ERROR variant: message"; exit code 1 if any.
  The PNG shows, per icon: the MDI original, filled and stroked at 72 px, then both at 24 px.
"""
import argparse, json, re, sys
import xml.etree.ElementTree as ET
import build as b


def check(name, waivers):
    """(paths {variant: d}, messages) for one name, linted the way build.py does it."""
    paths, msgs = {}, []
    for v in b.VARIANTS:
        root = ET.fromstring(b.source(name, v))
        ids = {el.get("id"): el for el in root.iter() if el.get("id")}
        hand = bool(b.hand_file(name, v))
        errs = b.lint_source(root, v) if hand else []
        try:
            p = b.area(root, {}, ids)
            if not hand:
                p = b.without_crumbs(p)
            if "mod-" in b.source(name, v):
                p = b.without_pinholes(p)
            errs += b.lint_shape(p, bool(root.get("data-overflow")) or not hand)
            paths[v] = b.to_d(p)
            if hand and (sc := b.sharp_corners(p)):
                msgs.append(f"note {v}: sharp outer corner at {' '.join(sc[:4])}")
        except Exception as e:
            errs.append(f"flatten failed: {e}")
            paths[v] = ""
        errs += b.WARNINGS
        b.WARNINGS.clear()
        b.APPLIED.clear()
        msgs += [f"ERROR {v}: {e}" for e in errs if not b.waived(name, e, waivers)]
    return paths, msgs


def mdi_path(n):
    f = b.ROOT / "vendor" / "mdi" / "svg" / f"{n}.svg"
    return re.search(r' d="([^"]*)"', f.read_text()).group(1) if f.exists() else ""


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("names", nargs="+")
    ap.add_argument("--out", help="write a PNG contact sheet here")
    args = ap.parse_args()
    b.K = 2.0  # the shipped radius, 4 px
    tags = json.loads((b.ROOT / "ha-tags.json").read_text())
    wanted = set(json.loads((b.ROOT / "ha-default-icons.json").read_text())) | set(tags)
    waivers = json.loads((b.ROOT / "waivers.json").read_text())
    todo, missing = [], []
    for n in args.names:
        if not (b.hand_file(n, "filled") and b.hand_file(n, "stroked")):
            print(f"{n}: ERROR missing icons/{n}.filled.svg or .stroked.svg (a strokes-only icon needs just .stroked.svg)")
            missing.append(n)  # still shown on the sheet, as the MDI original alone
            continue
        todo += [n] + sorted(w for w in wanted if w.rpartition("-")[0] == n and w.rpartition("-")[2] in b.MODS
                             and not b.hand_file(w, "stroked"))
    failed = bool(missing)
    cells = [(n, mdi_path(n), {"filled": "", "stroked": ""}, True) for n in missing]
    for n in dict.fromkeys(todo):
        paths, msgs = check(n, waivers)
        for m in msgs:
            print(f"{n}: {m}")
        failed |= any(m.startswith("ERROR") for m in msgs)
        cells.append((n, mdi_path(n), paths, bool(msgs)))
    if args.out and cells:
        import resvg_py
        cols, W, H = 4, 320, 112
        out = []
        for i, (n, mdi, p, bad) in enumerate(cells):
            x, y = i % cols * W, i // cols * H
            icon = lambda d, dx, s, c="#111": f'<g transform="translate({x + dx} {y + 8}) scale({s / 24})" fill="{c}"><path d="{d}"/></g>'
            out.append(f'<rect x="{x + 2}" y="{y + 2}" width="{W - 4}" height="{H - 4}" fill="#fff" stroke="{"#e5484d" if bad else "#ddd"}"/>'
                       + icon(mdi, 8, 72, "#999") + icon(p["filled"], 88, 72) + icon(p["stroked"], 168, 72)
                       + icon(p["filled"], 252, 24) + icon(p["stroked"], 284, 24)
                       + f'<text x="{x + 8}" y="{y + 102}" font-family="Helvetica" font-size="13">{n}</text>')
        rows = -(-len(cells) // cols)
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{cols * W}" height="{rows * H}">'
               f'<rect width="100%" height="100%" fill="#f4f4f4"/>{"".join(out)}</svg>')
        open(args.out, "wb").write(bytes(resvg_py.svg_to_bytes(svg_string=svg)))
        print(f"sheet: {args.out} (grey = MDI original, then filled, stroked, and both at 24 px; red frame = has messages)")
    print(f"{len(cells)} checked, {'FAILED' if failed else 'ok'}")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
