#!/usr/bin/env python3
"""Evidence + play-test report for a 3D character. Writes assets/characters3d/<name>/EVIDENCE.md
and evidence.json, plus .checks/playtest/<name>/report.json.

Sources: .checks/bake/<name>/frames (GSAP rig renders), .checks/bake/<name>/glb (the .glb
rendered by three.js GLTFLoader + AnimationMixer at the same times), .checks/evidence/<name>
(tools/verify3d.mjs), .checks/report-<name>.txt (browser check).
Pixel metrics on frames composited over white: changed% = share of pixels whose largest
channel difference exceeds 24/255; MAE = mean absolute difference, 0-255.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
name = sys.argv[1]
bake = ROOT / ".checks/bake" / name
evd = ROOT / ".checks/evidence" / name
dest = ROOT / "assets/characters3d" / name
ev = json.loads((evd / "evidence.json").read_text())
rig = json.loads((bake / "rig.json").read_text())
report_txt = (ROOT / ".checks" / f"report-{name}.txt").read_text() if (ROOT / ".checks" / f"report-{name}.txt").exists() else ""


def load(p, size=240):
    im = Image.open(p).convert("RGBA").resize((size, size))
    bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
    return np.asarray(Image.alpha_composite(bg, im).convert("RGB"), dtype=np.int16)


def alpha(p):
    return np.asarray(Image.open(p).convert("RGBA").resize((240, 240)))[..., 3]


def diff(a, b):
    d = np.abs(a - b)
    return float((d.max(axis=2) > 24).mean() * 100), float(d.mean())


out = {"name": name, "kind": "3d"}

# ---- glb vs rig, per state; play-test of every clip
fid, play = {}, []
for seg in rig["segments"]:
    st = seg["name"]
    fs = sorted((bake / "frames" / st).glob("*.png"))
    gs = [bake / "glb" / st / f.name for f in fs]
    maes = [diff(load(a), load(b))[1] for a, b in zip(fs, gs)]
    fid[st] = {"mean": round(float(np.mean(maes)), 3), "max": round(float(np.max(maes)), 3)}
    pick = gs[:: max(1, len(gs) // 4)][:4]
    cov = [float((alpha(p) > 16).mean()) for p in pick]
    fr = [load(p) for p in pick]
    motion = max(diff(fr[i], fr[k])[1] for i in range(len(fr)) for k in range(i + 1, len(fr)))
    ok = min(cov) > 0.04 and motion > 0.15
    play.append({"file": f"glb/{name}.glb", "runtime": "three.js GLTFLoader+AnimationMixer", "item": f"clip {st}", "ok": ok, "coverageMin": round(min(cov), 3), "motion": round(motion, 2), **({} if ok else {"why": "blank" if min(cov) <= 0.04 else "does not animate"})})
worst_mean = max(v["mean"] for v in fid.values())
worst_frame = max(v["max"] for v in fid.values())
fid_ok = worst_mean < 1.0 and worst_frame < 3.0
out["export_vs_rig"] = {"per_state": fid, "worst_mean": worst_mean, "worst_frame": worst_frame}

val = ev["glb"]["validator"]
play.append({"file": f"glb/{name}.glb", "runtime": f"Khronos glTF-Validator {val['validatorVersion']}", "item": "spec validation", "ok": val["errors"] == 0, "errors": val["errors"], "warnings": val["warnings"], **({} if val["errors"] == 0 else {"why": "; ".join(val["messages"])})})
play.append({"file": f"glb/{name}.glb", "runtime": "three.js GLTFLoader", "item": "loads with every clip", "ok": len(ev["glb"]["clips"]) == len(rig["segments"]), "clips": len(ev["glb"]["clips"])})

sp = dest / "exports/sprites"
for meta_p in sorted(sp.glob("*.meta.json")):
    meta = json.loads(meta_p.read_text())
    png, gif = sp / meta["image"], sp / meta["image"].replace(".png", ".gif")
    im = Image.open(png)
    play.append({"file": f"sprites/{png.name}", "runtime": "png+meta", "item": meta["state"], "ok": im.size == (meta["size"]["w"], meta["size"]["h"])})
    gi = Image.open(gif)
    n = getattr(gi, "n_frames", 1)
    total = 0
    for k in range(n):
        gi.seek(k)
        total += gi.info.get("duration", 0)
    want = sum(f["durationMs"] for f in meta["frames"])
    play.append({"file": f"sprites/{gif.name}", "runtime": "gif", "item": meta["state"], "ok": abs(total - want) <= 10 * n and n > 1, "durationMs": total})
for e in ev.get("errors", []):
    play.append({"file": "page", "runtime": "browser", "item": "page error", "ok": False, "why": e})
quarantined = sorted({p["file"] for p in play if not p["ok"]})
files = sorted({p["file"] for p in play if p["file"] != "page"})
pt = {"name": name, "files": len(files), "checks": len(play), "quarantined": quarantined, "failures": [p for p in play if not p["ok"]], "results": play}
(ROOT / ".checks/playtest" / name).mkdir(parents=True, exist_ok=True)
(ROOT / ".checks/playtest" / name / "report.json").write_text(json.dumps(pt, indent=1))
out["playtest"] = {"files": pt["files"], "runtime_checks": pt["checks"], "quarantined": quarantined}
out["glb"] = {"bytes": val["after"], "validator_errors": val["errors"], "validator_warnings": val["warnings"], "clips": ev["glb"]["clips"]}

# ---- look
g = ev["gsap"]["look"]
lf = [load(p) for p in sorted((evd / "glb").glob("look-*.png"))]
lr = diff(lf[0], lf[1])[0]
ud = diff(lf[2], lf[3])[0]
out["look"] = {"gsap_pupil_units": {k: [g[k]["x"], g[k]["y"]] for k in ("left", "right", "up", "down")}, "gsap_head_yaw_rad": {k: g[k]["headRy"] for k in ("left", "right")}, "glb_left_vs_right_changed_pct": round(lr, 2), "glb_up_vs_down_changed_pct": round(ud, 2)}
span_x = g["right"]["x"] - g["left"]["x"]
span_y = g["up"]["y"] - g["down"]["y"]
look_ok = span_x > 0.05 and span_y > 0.05 and lr > 0.2 and ud > 0.2

# ---- interaction
idle0 = load(bake / "frames/idle/0000.png")
gs = [diff(idle0, load(p)) for p in sorted((bake / "frames/signature").glob("*.png"))]
pf = sorted((evd / "glb").glob("poke-*.png"))
pre = load(pf[0])
rs = [diff(pre, load(p)) for p in pf[1:]]
seq_i, seq_s = ev["glb"]["poke_from_idle"], ev["glb"]["poke_from_sad"]
out["interaction"] = {"rig_signature_peak_changed_pct": round(max(x[0] for x in gs), 2), "rig_signature_peak_mae": round(max(x[1] for x in gs), 2), "glb_poke_peak_changed_pct": round(max(x[0] for x in rs), 2), "glb_poke_peak_mae": round(max(x[1] for x in rs), 2), "glb_sequence_from_idle": seq_i, "glb_sequence_from_sad": seq_s}
inter_ok = out["interaction"]["rig_signature_peak_changed_pct"] > 5 and out["interaction"]["glb_poke_peak_changed_pct"] > 5 and seq_i[-2:] == ["signature", "idle"] and seq_s[-2:] == ["signature", "sad"]

# ---- moods
moods = ev["glb"]["moods"]
out["moods"] = {m["mood"]: m["active"] for m in moods}
mood_ok = all(any(a.startswith(m["mood"] + ":") and float(a.split(":")[1]) > 0.9 for a in m["active"]) for m in moods)

# ---- no-pop on cross-fades
def worst(prefix):
    fs = [load(p) for p in sorted((evd / "glb").glob(f"{prefix}-*.png"))]
    return max(diff(fs[i], fs[i + 1])[0] for i in range(len(fs) - 1))


tr = {}
for pair in sorted({p.name[3:].rsplit("-", 1)[0] for p in (evd / "glb").glob("tr-*.png")}):
    t = worst(f"tr-{pair}")
    base = max(worst(f"ba-{pair}"), worst(f"bb-{pair}"))
    a = sorted((evd / "glb").glob(f"ba-{pair}-*.png"))
    b = sorted((evd / "glb").glob(f"bb-{pair}-*.png"))
    cut = diff(load(a[8]), load(b[0]))[0]
    tr[pair] = {"worst_frame_changed_pct": round(t, 2), "baseline_changed_pct": round(base, 2), "hard_cut_changed_pct": round(cut, 2), "pop": t > base * 1.25 + 2}
gsap_pop = {k: v for k, v in re.findall(r"PASS  transitions: (no [a-z/ ()-]+pops[a-z ()]*)[^—]*— (worst [^\n]+)", report_txt)}
pop_ok = not any(v["pop"] for v in tr.values()) and len(gsap_pop) == 3
out["no_pop"] = {"glb_crossfade_60fps": tr, "gsap_browser_check": gsap_pop}

checks = re.search(r"(\d+)/(\d+) checks passed", report_txt)
checks_ok = bool(checks) and checks.group(1) == checks.group(2)
out["browser_check"] = checks.group(0) if checks else None
budget = re.search(r"60fps budget[^—]*— ([^\n]+)", report_txt)
out["frame_budget"] = budget.group(1) if budget else None
glb_ok = val["errors"] == 0 and not quarantined
out["loop_overruns"] = rig.get("warnings", [])
loops_ok = not out["loop_overruns"]
verdict = {"loops_close": loops_ok, "look": look_ok, "interaction": inter_ok, "moods": mood_ok, "no_pop": pop_ok, "glb_valid_and_playtested": glb_ok, "export_fidelity": fid_ok, "browser_check": checks_ok}
out["verdict"] = verdict
out["pass"] = all(verdict.values())
(dest / "evidence.json").write_text(json.dumps(out, indent=2))

P = lambda b: "PASS" if b else "FAIL"  # noqa: E731
I = out["interaction"]
md = f"""# {name} evidence (3D)

Generated by `tools/verify3d.mjs` and `tools/evidence3d_report.py`. Raw numbers: [`evidence.json`](./evidence.json).

**Overall: {P(out["pass"])}**

| Check | Result |
|---|---|
| Every loop fits its declared length (seamless wrap) | {P(loops_ok)} |
| Look travel (rig pupils + head, glb lookAt) | {P(look_ok)} |
| Signature interaction changes pixels and returns to mood (rig and glb) | {P(inter_ok)} |
| Every mood clip plays at full weight in the glb player | {P(mood_ok)} |
| No pops on cross-fades | {P(no_pop := pop_ok)} |
| glTF valid (Khronos validator) and every file play-tested | {P(glb_ok)} ({pt["files"]} files, {pt["checks"]} runtime checks, quarantined: {len(quarantined)}; validator {val["errors"]} errors, {val["warnings"]} warnings) |
| glb matches the rig frame by frame | {P(fid_ok)} (worst state mean {worst_mean} /255, worst frame {worst_frame}) |
| Browser check | {P(checks_ok)} ({out["browser_check"]}) |

Frame budget: {out["frame_budget"]}.

## Look travel

GSAP rig, `lookAt` toward far points: pupil offset (units) left {g["left"]["x"]}, right {g["right"]["x"]}, up {g["up"]["y"]}, down {g["down"]["y"]}; head yaw {g["left"]["headRy"]} / {g["right"]["headRy"]} rad. glb player `lookAt(-1,0)` vs `lookAt(1,0)` changes {round(lr, 2)}% of pixels, up vs down {round(ud, 2)}%.

## Signature interaction

| | Peak pixels changed | Peak MAE |
|---|---|---|
| Rig, signature vs rest | {I["rig_signature_peak_changed_pct"]}% | {I["rig_signature_peak_mae"]} |
| glb player, after `poke()` vs before | {I["glb_poke_peak_changed_pct"]}% | {I["glb_poke_peak_mae"]} |

glb clip sequence after `poke()` from idle: {" → ".join(seq_i)}. From sad: {" → ".join(seq_s)}.

## No pops

glb player cross-fades (0.38 s) at 60 fps, against the worst single-frame change without a switch:

| Switch | Worst frame during switch | Baseline (no switch) | A hard cut would change | Pop |
|---|---|---|---|---|
""" + "\n".join(f"| {k.replace('-', ' → ')} | {v['worst_frame_changed_pct']}% | {v['baseline_changed_pct']}% | {v['hard_cut_changed_pct']}% | {'YES' if v['pop'] else 'no'} |" for k, v in tr.items()) + """

GSAP rig, all 56 state pairs stepped frame by frame in the browser:

""" + "\n".join(f"- {k}: {v}" for k, v in gsap_pop.items()) + """

## glb vs rig per state (MAE /255)

| State | Mean | Worst frame |
|---|---|---|
""" + "\n".join(f"| {k} | {v['mean']} | {v['max']} |" for k, v in fid.items()) + "\n"
(dest / "EVIDENCE.md").write_text(md)
print(f"{name}: evidence {P(out['pass'])} " + " ".join(f"{k}={'ok' if v else 'FAIL'}" for k, v in verdict.items()) + f"  glb {val['after']//1024} KB, worst MAE {worst_mean}/{worst_frame}")
