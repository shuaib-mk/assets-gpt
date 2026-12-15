#!/usr/bin/env python3
"""Build Lottie JSON / dotLottie from a baked GSAP rig, using python-lottie.

    tools/.venv/bin/python tools/build_lottie.py slime

Input : .checks/bake/<asset>/rig.json   (from `node tools/bake.mjs <asset>`)
Output: assets/characters/<asset>/exports/lottie/
          <asset>.json          every state on one timeline, one marker per state
          <asset>-<state>.json  one seamless loop per state
          <asset>.lottie        dotLottie v2 with one animation per state

Mapping (SVG rig -> Lottie):
  every <g>            -> null layer, anchor = GSAP transform-origin (the joint),
                          position = origin + (x, y), rotation, scale; parented like the DOM
  every shape element  -> shape layer parented to its <g>; opacity is the product of
                          its ancestors' opacity (Lottie parenting does not inherit opacity)
  clip-path on a <g>   -> an alpha track matte above each clipped shape layer
  data-morph paths     -> animated path keyframes (mouth shapes)
Motion is baked from the GSAP timelines at the rig's fps, then refit as cubic-bezier
eased keyframes: each segment is extended while one fitted ease stays within a
sub-pixel tolerance of every baked sample, so elastic/back/power curves survive
as real easing handles instead of linear steps.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from lottie import objects
from lottie.nvector import NVector

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / ".kiro/skills/lottie-animator/scripts"))
import dotlottie  # noqa: E402  (skill script: dotLottie v2 packer)

TOL = {"p": 0.05, "s": 0.15, "r": 0.08, "o": 0.5, "d": 0.05}


# ---------------------------------------------------------------- geometry
def parse_path(d: str):
    """Absolute/relative M L H V C Z -> list of subpaths [(points, closed)].
    Each point: [x, y, in_dx, in_dy, out_dx, out_dy]."""
    toks = re.findall(r"[MLHVCZmlhvcz]|-?\d*\.?\d+(?:e-?\d+)?", d)
    i, cmd = 0, None
    subs, pts = [], []
    cx = cy = sx = sy = 0.0

    def num():
        nonlocal i
        v = float(toks[i])
        i += 1
        return v

    while i < len(toks):
        if re.match(r"[A-Za-z]", toks[i]):
            cmd = toks[i]
            i += 1
            if cmd in "Zz":
                if pts and abs(pts[-1][0] - pts[0][0]) < 1e-6 and abs(pts[-1][1] - pts[0][1]) < 1e-6 and len(pts) > 1:
                    pts[0][2], pts[0][3] = pts[-1][2], pts[-1][3]
                    pts.pop()
                subs.append((pts, True))
                pts = []
                cx, cy = sx, sy
                continue
        rel = cmd.islower()
        c = cmd.upper()
        if c == "M":
            x, y = num(), num()
            if rel:
                x, y = cx + x, cy + y
            if pts:
                subs.append((pts, False))
            pts = [[x, y, 0, 0, 0, 0]]
            cx, cy, sx, sy = x, y, x, y
            cmd = "l" if rel else "L"
        elif c in "LHV":
            if c == "L":
                x, y = num(), num()
                if rel:
                    x, y = cx + x, cy + y
            elif c == "H":
                x = num() + (cx if rel else 0)
                y = cy
            else:
                y = num() + (cy if rel else 0)
                x = cx
            pts.append([x, y, 0, 0, 0, 0])
            cx, cy = x, y
        elif c == "C":
            v = [num() for _ in range(6)]
            if rel:
                v = [v[0] + cx, v[1] + cy, v[2] + cx, v[3] + cy, v[4] + cx, v[5] + cy]
            pts[-1][4], pts[-1][5] = v[0] - cx, v[1] - cy
            pts.append([v[4], v[5], v[2] - v[4], v[3] - v[5], 0, 0])
            cx, cy = v[4], v[5]
        else:
            raise ValueError(f"unsupported path command {cmd} in {d[:40]}")
    if pts:
        subs.append((pts, False))
    return subs


def bezier(points, closed):
    b = objects.Bezier()
    b.closed = closed
    for x, y, ix, iy, ox, oy in points:
        b.add_point(NVector(x, y), NVector(ix, iy), NVector(ox, oy))
    return b


def hex_rgba(h, a=1.0):
    h = h.lstrip("#")
    return NVector(int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)


def geometry_items(geom):
    """Lottie shape items for a static geometry (morph keys are patched in later)."""
    t = geom["type"]
    if t == "ellipse":
        e = objects.Ellipse()
        e.position.value = NVector(geom["cx"], geom["cy"])
        e.size.value = NVector(geom["rx"] * 2, geom["ry"] * 2)
        return [e]
    if t == "rect":
        r = objects.Rect()
        r.position.value = NVector(geom["x"] + geom["w"] / 2, geom["y"] + geom["h"] / 2)
        r.size.value = NVector(geom["w"], geom["h"])
        r.rounded.value = geom.get("rx", 0)
        return [r]
    items = []
    for pts, closed in parse_path(geom["d"]):
        p = objects.Path()
        p.shape.value = bezier(pts, closed)
        items.append(p)
    return items


def paint_items(paint, gradients):
    items = []
    fill = paint["fill"]
    if fill and fill != "none":
        m = re.match(r"url\(#([^)]+)\)", fill)
        if m:
            g = gradients[m.group(1)]
            gf = objects.GradientFill()
            if g["type"] == "radial":
                gf.gradient_type = objects.GradientType.Radial
                gf.start_point.value = NVector(g["cx"], g["cy"])
                gf.end_point.value = NVector(g["cx"] + g["r"], g["cy"])
                gf.highlight_length.value = 0
                gf.highlight_angle.value = 0
            else:
                gf.start_point.value = NVector(g["x1"], g["y1"])
                gf.end_point.value = NVector(g["x2"], g["y2"])
            gf.colors.set_stops([(o, hex_rgba(c, a)) for o, c, a in g["stops"]])
            gf.opacity.value = 100 * paint["fillOpacity"]
            items.append(gf)
        else:
            f = objects.Fill(NVector(*hex_rgba(fill).components[:3]))
            f.opacity.value = 100 * paint["fillOpacity"]
            items.append(f)
    if paint.get("stroke") and paint["stroke"] != "none":
        s = objects.Stroke(NVector(*hex_rgba(paint["stroke"]).components[:3]), paint["strokeWidth"])
        s.line_cap = {"round": objects.LineCap.Round, "square": objects.LineCap.Square}.get(paint["linecap"], objects.LineCap.Butt)
        s.line_join = {"round": objects.LineJoin.Round, "bevel": objects.LineJoin.Bevel}.get(paint["linejoin"], objects.LineJoin.Miter)
        items.append(s)
    return items


# ---------------------------------------------------------------- eased keyframe fitting
def _fit(series, a, b, groups):
    """Fit cubic-bezier easing handles for samples a..b. With handle x fixed at
    1/3 and 2/3 the curve is a cubic in time, so (y1, y2) per dimension group is
    a 2x2 least-squares solve in value space. Returns (handles, max_error)."""
    fa, va = series[a]
    fb, vb = series[b]
    span = fb - fa
    handles, err = [], 0.0
    for dims in groups:
        s11 = s12 = s22 = r1 = r2 = 0.0
        rows = []
        for m in range(a + 1, b):
            u = (series[m][0] - fa) / span
            b1, b2, b3 = 3 * (1 - u) ** 2 * u, 3 * (1 - u) * u * u, u ** 3
            for d in dims:
                delta = vb[d] - va[d]
                y = series[m][1][d] - va[d] - delta * b3
                p, q = delta * b1, delta * b2
                s11 += p * p; s12 += p * q; s22 += q * q; r1 += p * y; r2 += q * y
                rows.append((p, q, y))
        det = s11 * s22 - s12 * s12
        if rows and abs(det) > 1e-9:
            y1, y2 = (r1 * s22 - r2 * s12) / det, (s11 * r2 - s12 * r1) / det
        else:
            # No interior samples (1-frame segment) or no change: Hermite handles
            # from the sampled velocity at each end, so keys stay C1-continuous.
            d = dims[0]
            delta = vb[d] - va[d]
            if abs(delta) < 1e-9:
                y1, y2 = 0.0, 1.0  # value holds; ease shape is irrelevant
            else:
                def vel(i):
                    lo, hi = max(0, i - 1), min(len(series) - 1, i + 1)
                    return (series[hi][1][d] - series[lo][1][d]) / (series[hi][0] - series[lo][0])
                y1 = vel(a) * span / (3 * delta)
                y2 = 1 - vel(b) * span / (3 * delta)
        y1, y2 = max(-3.0, min(4.0, y1)), max(-3.0, min(4.0, y2))
        for p, q, y in rows:
            err = max(err, abs(p * y1 + q * y2 - y))
        handles.append((y1, y2))
    return handles, err


def eased_keys(series, tol, groups):
    """Greedy: extend each keyframe segment while one eased curve still passes
    within tol of every baked sample. Returns [(frame, value, handles|None)]."""
    keys, a, n = [], 0, len(series)
    while a < n - 1:
        b, best = a + 1, None
        while b < n:
            h, e = _fit(series, a, b, groups)
            if e > tol:
                break
            best = (b, h)
            b += 1
        b, h = best
        keys.append((series[a][0], series[a][1], h))
        a = b
    keys.append((series[-1][0], series[-1][1], None))
    return keys


def is_static(series, tol):
    return all(max(abs(x - y) for x, y in zip(series[0][1], v)) <= tol * 0.25 for _, v in series)


def prop_json(series, tol, per_dim=True, wrap=lambda v: list(v)):
    """Lottie animatable property from baked samples (value lists).
    per_dim=False shares one ease across all axes: ThorVG (dotLottie) only reads
    the first handle of a multi-dimensional keyframe, lottie-web reads all."""
    if is_static(series, tol):
        return {"a": 0, "k": wrap(series[0][1])}
    k = len(series[0][1])
    groups = [[d] for d in range(k)] if per_dim else [list(range(k))]
    kfs = []
    for f, v, h in eased_keys(series, tol, groups):
        kf = {"t": round(f, 3), "s": list(v)}  # keyframe values are always arrays, even 1-D
        if h is not None:
            kf["o"] = {"x": [1 / 3] * len(h), "y": [round(y1, 4) for y1, _ in h]}
            kf["i"] = {"x": [2 / 3] * len(h), "y": [round(y2, 4) for _, y2 in h]}
        kfs.append(kf)
    return {"a": 1, "k": kfs}


def path_dict(d):
    out = []
    for pts, closed in parse_path(d):
        out.append({"c": closed, "v": [[r(x), r(y)] for x, y, *_ in pts], "i": [[r(p[2]), r(p[3])] for p in pts], "o": [[r(p[4]), r(p[5])] for p in pts]})
    return out


def r(v):
    return round(v, 3)


def nums(d):
    return [float(x) for x in re.findall(r"-?\d*\.?\d+", d)]


# ---------------------------------------------------------------- build
def build(rig, segments, name):
    """Returns a Lottie dict. python-lottie builds the layer/shape structure;
    the baked motion is written as eased keyframes (fitted bezier handles)."""
    fps = rig["fps"]
    vb = rig["viewBox"]
    nodes = rig["nodes"]
    gradients = rig["gradients"]

    # segments back to back; each keeps its wrap sample at end-0.01 so a looping
    # segment never interpolates toward the next state's first frame
    timeline, markers, start = [], [], 0
    for seg in segments:
        n = len(seg["frames"]) - 1
        for k, fr in enumerate(seg["frames"]):
            timeline.append((start + k if k < n else start + n - 0.01, fr))
        markers.append((seg["name"], start, n))
        start += n
    total = start

    anim = objects.Animation(total, fps)
    anim.width, anim.height = int(vb[2]), int(vb[3])
    anim.name = name
    anim.in_point, anim.out_point = 0, total

    group_ids = [n["id"] for n in nodes if n["tag"] == "g"]
    ind = {gid: i + 1 for i, gid in enumerate(group_ids)}
    ROOT_IND = 10000  # viewBox origin offset: SVG user space -> composition space
    parent_g = {n["id"]: n["parent"] for n in nodes}
    patches = {}  # layer ind -> list of (path tuple, property json)

    def chain_opacity(nid, sample):
        o = 1.0
        while nid is not None:
            o *= sample["nodes"][nid]["o"]
            nid = parent_g[nid]
        return o

    def clip_owner(nid):
        p = parent_g[nid]
        while p is not None:
            if nodes[p].get("clip"):
                return p
            p = parent_g[p]
        return None

    def path_prop(dseries):
        if all(d == dseries[0][1] for _, d in dseries):
            return {"a": 0, "k": path_dict(dseries[0][1])[0]}
        numeric = [(f, nums(d)) for f, d in dseries]
        by_frame = dict(dseries)
        kfs = []
        for f, _, h in eased_keys(numeric, TOL["d"], [list(range(len(numeric[0][1])))]):
            kf = {"t": round(f, 3), "s": [path_dict(by_frame[f])[0]]}
            if h is not None:
                kf["o"] = {"x": [1 / 3], "y": [round(h[0][0], 4)]}
                kf["i"] = {"x": [2 / 3], "y": [round(h[0][1], 4)]}
            kfs.append(kf)
        return {"a": 1, "k": kfs}

    def new_layer(kind, lname, index, parent):
        layer = objects.ShapeLayer() if kind == "shape" else objects.NullLayer()
        layer.name, layer.index = lname, index
        layer.parent_index = ind[parent] if parent is not None else ROOT_IND
        layer.in_point, layer.out_point, layer.start_time = 0, total, 0
        return layer

    shape_layers, next_ind = [], len(group_ids) + 1
    for n in nodes:
        if n["tag"] == "g":
            continue
        op_series = [(t, [round(100 * chain_opacity(n["id"], s), 3)]) for t, s in timeline]
        if max(v[0] for _, v in op_series) < 0.5:
            continue  # never visible in this file
        layer = new_layer("shape", n["part"] or f'{n["tag"]}-{n["id"]}', next_ind, parent_g[n["id"]])
        next_ind += 1
        grp = objects.Group()
        grp.name = layer.name
        for it in geometry_items(n["geom"]) + paint_items(n["paint"], gradients):
            grp.add_shape(it)
        layer.add_shape(grp)
        patches[layer.index] = [(("ks", "o"), prop_json(op_series, TOL["o"], wrap=lambda v: v[0]))]
        if n["geom"].get("morph"):
            patches[layer.index].append((("shapes", 0, "it", 0, "ks"), path_prop([(t, s["nodes"][n["id"]]["d"]) for t, s in timeline])))
        shape_layers.append((n, layer))

    out_layers = []
    for n, layer in reversed(shape_layers):  # Lottie: first layer paints on top
        owner = clip_owner(n["id"])
        if owner is not None:
            geom = nodes[owner]["clip"][0]  # one clip shape per clip-path in these rigs
            matte = new_layer("shape", f"{layer.name} matte", next_ind, owner)
            next_ind += 1
            mg = objects.Group()
            for it in geometry_items(geom):
                mg.add_shape(it)
            mf = objects.Fill(NVector(1, 1, 1))
            mf.opacity.value = 100
            mg.add_shape(mf)
            matte.add_shape(mg)
            matte.matte_target = 1  # td: this layer is the matte for the one below
            layer.matte_mode = objects.MatteMode.Alpha
            if geom.get("morph"):
                series = [(t, next(c for c in s["clips"] if c["id"] == owner)["d"][0]) for t, s in timeline]
                patches[matte.index] = [(("shapes", 0, "it", 0, "ks"), path_prop(series))]
            out_layers.append(matte)
        out_layers.append(layer)

    for gid in group_ids:  # null layer per <g>: the joint
        n = nodes[gid]
        nl = new_layer("null", (n["part"] or f"g-{gid}") + " (joint)", ind[gid], parent_g[gid])
        s0 = timeline[0][1]["nodes"][gid]
        if "ax" in s0:
            nl.transform.anchor_point.value = NVector(s0["ax"], s0["ay"])
            S = lambda k: [s["nodes"][gid][k] for _, s in timeline]
            if any(abs(v) > 1e-3 for v in S("k")):
                raise SystemExit(f"{nl.name}: skew is not exported; keep skew on interactive-only groups")
            ts = [t for t, _ in timeline]
            patches[nl.index] = [
                (("ks", "p"), prop_json(list(zip(ts, [[round(s0["ax"] + x, 3), round(s0["ay"] + y, 3)] for x, y in zip(S("x"), S("y"))])), TOL["p"], per_dim=False)),
                (("ks", "s"), prop_json(list(zip(ts, [[round(100 * a, 3), round(100 * b, 3)] for a, b in zip(S("sx"), S("sy"))])), TOL["s"], per_dim=False)),
                (("ks", "r"), prop_json(list(zip(ts, [[v] for v in S("r")])), TOL["r"], wrap=lambda v: v[0])),
            ]
        nl.transform.opacity.value = 100
        out_layers.append(nl)

    root = objects.NullLayer()
    root.name, root.index = "viewBox origin", ROOT_IND
    root.transform.position.value = NVector(-vb[0], -vb[1])
    root.transform.opacity.value = 100
    root.in_point, root.out_point, root.start_time = 0, total, 0
    out_layers.append(root)
    anim.layers.extend(out_layers)
    d = anim.to_dict()
    by_ind = {l["ind"]: l for l in d["layers"]}
    for li, items in patches.items():
        for path, value in items:
            tgt = by_ind[li]
            for key in path[:-1]:
                tgt = tgt[key]
            tgt[path[-1]] = value
    if len(segments) > 1:
        d["markers"] = [{"cm": nm, "tm": st, "dr": dr} for nm, st, dr in markers]
    return d


def finalize(d):
    d["meta"] = {"g": "assets-gpt bake (GSAP rig -> python-lottie)", "tc": "#ffffff"}
    d["v"] = "5.7.0"
    return d


def main():
    asset = sys.argv[1] if len(sys.argv) > 1 else "slime"
    rig = json.loads((ROOT / ".checks/bake" / asset / "rig.json").read_text())
    out = ROOT / "assets/characters" / asset / "exports/lottie"
    out.mkdir(parents=True, exist_ok=True)
    per_state = []
    for seg in rig["segments"]:
        d = finalize(build(rig, [seg], f"{asset}-{seg['name']}"))
        p = out / f"{asset}-{seg['name']}.json"
        p.write_text(json.dumps(d, separators=(",", ":")))
        per_state.append(p)
        print(f"{p.relative_to(ROOT)}  {p.stat().st_size/1024:.1f} KB  layers={len(d['layers'])}")
    d = finalize(build(rig, rig["segments"], asset))
    p = out / f"{asset}.json"
    p.write_text(json.dumps(d, separators=(",", ":")))
    print(f"{p.relative_to(ROOT)}  {p.stat().st_size/1024:.1f} KB  markers={[m['cm'] for m in d['markers']]}")
    dotlottie.main(["pack", *map(str, per_state), "-o", str(out / f"{asset}.lottie")])


if __name__ == "__main__":
    main()
