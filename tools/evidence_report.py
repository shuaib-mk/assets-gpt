#!/usr/bin/env python3
"""Write assets/characters/<name>/EVIDENCE.md + evidence.json from measured data.

Sources: .checks/evidence/<name>/ (tools/evidence.mjs), .checks/bake/<name>/frames
(GSAP rig renders), .checks/report-<name>.txt (browser check, lint, export-vs-rig MAE),
.checks/playtest/<name>/report.json (tools/playtest.mjs).

Pixel metrics, on frames composited over white:
  changed%  share of pixels whose largest channel difference exceeds 24/255
  MAE       mean absolute difference, 0-255
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
name = sys.argv[1]
evd = ROOT / ".checks/evidence" / name
bake = ROOT / ".checks/bake" / name
ev = json.loads((evd / "evidence.json").read_text())
report_txt = (ROOT / ".checks" / f"report-{name}.txt").read_text() if (ROOT / ".checks" / f"report-{name}.txt").exists() else ""
play = json.loads((ROOT / ".checks/playtest" / name / "report.json").read_text())


def load(p, size=240):
    im = Image.open(p).convert("RGBA").resize((size, size))
    bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
    return np.asarray(Image.alpha_composite(bg, im).convert("RGB"), dtype=np.int16)


def diff(a, b):
    d = np.abs(a - b)
    return float((d.max(axis=2) > 24).mean() * 100), float(d.mean())


out = {"name": name}

# ---- look travel
g, r = ev["gsap"]["look"], ev["rive"]["look"]
out["look"] = {
    "gsap_units": {k: [round(g[k]["x"], 2), round(g[k]["y"], 2)] for k in ("left", "right", "up", "down")},
    "rive_units": {k: [round(r[k].get("x", 0), 2), round(r[k].get("y", 0), 2)] for k in ("left", "right", "up", "down")},
}
gx = g["right"]["x"] - g["left"]["x"]
gy = g["down"]["y"] - g["up"]["y"]
rx = r["right"].get("x", 0) - r["left"].get("x", 0)
ry = r["down"].get("y", 0) - r["up"].get("y", 0)
look_frames = sorted((evd / "rive").glob("look-*.png"))
lf = [load(p) for p in look_frames]
lr_changed, _ = diff(lf[0], lf[1]) if len(lf) >= 2 else (0, 0)
out["look"].update(gsap_span=[round(gx, 2), round(gy, 2)], rive_span=[round(rx, 2), round(ry, 2)], rive_left_vs_right_changed_pct=round(lr_changed, 2))
look_ok = gx > 4 and gy > 4 and abs(gx - rx) < 0.25 and abs(gy - ry) < 0.25 and lr_changed > 0.2

# ---- interaction pixel change
idle0 = load(bake / "frames/idle/0000.png")
sig_frames = sorted((bake / "frames/signature").glob("*.png"))
gs = [diff(idle0, load(p)) for p in sig_frames]
poke_frames = sorted((evd / "rive").glob("poke-*.png"))
pre = load(poke_frames[0])
rs = [diff(pre, load(p)) for p in poke_frames[1:]]
changes = ev["rive"].get("poke_from_idle", {}).get("changes", [])
seq = [s for c in changes for s in c["states"] if s != "unknown"]
seq_sad = [s for c in ev["rive"].get("poke_from_sad", {}).get("changes", []) for s in c["states"] if s != "unknown"]
out["interaction"] = {
    "gsap_signature_peak_changed_pct": round(max(x[0] for x in gs), 2),
    "gsap_signature_peak_mae": round(max(x[1] for x in gs), 2),
    "rive_poke_peak_changed_pct": round(max(x[0] for x in rs), 2),
    "rive_poke_peak_mae": round(max(x[1] for x in rs), 2),
    "rive_poke_end_changed_pct": round(rs[-1][0], 2),
    "rive_state_sequence_from_idle": seq,
    "rive_state_sequence_from_sad": seq_sad,
}
inter_ok = (
    out["interaction"]["gsap_signature_peak_changed_pct"] > 5
    and out["interaction"]["rive_poke_peak_changed_pct"] > 5
    and seq[-2:] == ["signature", "idle"]
    and seq_sad[-2:] == ["signature", "sad"]
)

# ---- moods reachable
moods = ev["rive"]["moods"]
need = ["idle", "happy", "sad", "celebrate", "sleep"]
mood_ok = all(m["mood"] == "idle" or m["mood"] in m["entered"] for m in moods) and all(n in [m["mood"] for m in moods] for n in need)
out["moods"] = {m["mood"]: (m["entered"] or ["(start state)"]) for m in moods}

# ---- no-pop: rive 60 fps frames across mood switches, and the browser check
tr = {}
def worst_steps(prefix):
    fs = [load(p) for p in sorted((evd / "rive").glob(f"{prefix}-*.png"))]
    st = [diff(fs[i], fs[i + 1]) for i in range(len(fs) - 1)]
    return max(x[0] for x in st), max(x[1] for x in st)
for pair in sorted({p.name[3:].rsplit("-", 1)[0] for p in (evd / "rive").glob("tr-*.png")}):
    t = worst_steps(f"tr-{pair}")
    base = max(worst_steps(f"ba-{pair}")[0], worst_steps(f"bb-{pair}")[0])
    src = sorted((evd / "rive").glob(f"ba-{pair}-*.png"))
    dst = sorted((evd / "rive").glob(f"bb-{pair}-*.png"))
    cut = diff(load(src[8]), load(dst[0]))[0]  # what an unblended switch would do in one frame
    # a pop is a single frame that changes clearly more than either mood does on its own
    lat = (ev["rive"].get("switchLatency") or {}).get(pair)
    tr[pair] = {"latency_ms": lat, "worst_frame_changed_pct": round(t[0], 2), "worst_frame_mae": round(t[1], 2), "baseline_changed_pct": round(base, 2), "hard_cut_changed_pct": round(cut, 2), "pop": t[0] > base * 1.25 + 2}
gsap_pop = {k: v for k, v in re.findall(r"PASS  transitions: (no [a-z/ ]+pops)[^—]*— (worst [^\n]+)", report_txt)}
pop_ok = not any(v["pop"] for v in tr.values()) and len(gsap_pop) == 3
out["no_pop"] = {"rive_60fps": tr, "gsap_browser_check": gsap_pop}

# ---- lint, export fidelity, browser check, play-test
lint = re.search(r"lottie lint PASS files: (\d+)/(\d+)", report_txt)
mae = re.search(r"WORST MEAN MAE (.*?)  (OK|CHECK)", report_txt)
checks = re.search(r"(\d+)/(\d+) checks passed", report_txt)
out["lint"] = {"pass": int(lint.group(1)), "files": int(lint.group(2))} if lint else None
out["export_vs_rig_worst_state_mae"] = mae.group(1) if mae else None
out["browser_check"] = checks.group(0) if checks else None
out["playtest"] = {"files": play["files"], "runtime_checks": play["checks"], "quarantined": play["quarantined"]}
lint_ok = bool(lint) and lint.group(1) == lint.group(2)
checks_ok = bool(checks) and checks.group(1) == checks.group(2)
play_ok = not play["quarantined"]
mae_ok = bool(mae) and mae.group(2) == "OK"

rigj = json.loads((bake / "rig.json").read_text())
out["loop_overruns"] = rigj.get("warnings", [])
loops_ok = not out["loop_overruns"]
verdict = {"loops_close": loops_ok, "look": look_ok, "interaction": inter_ok, "moods": mood_ok, "no_pop": pop_ok, "lint": lint_ok, "export_fidelity": mae_ok, "browser_check": checks_ok, "playtest": play_ok}
out["verdict"] = verdict
out["pass"] = all(verdict.values())

dest = ROOT / "assets/characters" / name
(dest / "evidence.json").write_text(json.dumps(out, indent=2))
P = lambda b: "PASS" if b else "FAIL"  # noqa: E731
L = out["look"]
I = out["interaction"]
md = f"""# {name} evidence

Generated by `tools/evidence.mjs`, `tools/playtest.mjs` and `tools/evidence_report.py`. Raw numbers: [`evidence.json`](./evidence.json).

**Overall: {P(out["pass"])}**

| Check | Result |
|---|---|
| Every loop fits its declared length (seamless wrap) | {P(loops_ok)} |
| Look travel (rig and Rive agree) | {P(look_ok)} |
| Signature interaction changes pixels and returns to mood | {P(inter_ok)} |
| Mood input reaches idle, happy, sad, celebrate, sleep (+ thinking, wave, walk) | {P(mood_ok)} |
| No pops on transitions | {P(pop_ok)} |
| Lottie lint `--strict` | {P(lint_ok)} ({out["lint"]["pass"] if out["lint"] else 0}/{out["lint"]["files"] if out["lint"] else 0} files) |
| Exports match the rig | {P(mae_ok)} (worst state mean pixel difference /255: {out["export_vs_rig_worst_state_mae"]}) |
| Browser check | {P(checks_ok)} ({out["browser_check"]}) |
| Play-test, every file in its runtime | {P(play_ok)} ({play["files"]} files, {play["checks"]} runtime checks, quarantined: {len(play["quarantined"])}) |

## Look travel

Pupil offset in SVG units when looking at a far point (GSAP `lookAt`) and at `lookX`/`lookY` = ±100 (Rive).

| Direction | GSAP rig (x, y) | Rive runtime (x, y) |
|---|---|---|
""" + "\n".join(f"| {k} | {L['gsap_units'][k]} | {L['rive_units'][k]} |" for k in ("left", "right", "up", "down")) + f"""

Span left→right / up→down: rig {L["gsap_span"][0]} / {L["gsap_span"][1]} units, Rive {L["rive_span"][0]} / {L["rive_span"][1]} units. At a 240 px render one unit is {round(240 / 280, 2)} px. Rive lookX −100 vs +100 changes {L["rive_left_vs_right_changed_pct"]}% of pixels (eyes only).

## Signature interaction

| | Peak pixels changed | Peak MAE |
|---|---|---|
| GSAP rig, signature vs rest pose | {I["gsap_signature_peak_changed_pct"]}% | {I["gsap_signature_peak_mae"]} |
| Rive, after `poke` vs before | {I["rive_poke_peak_changed_pct"]}% | {I["rive_poke_peak_mae"]} |

Rive state sequence after `poke` from idle: {" → ".join(I["rive_state_sequence_from_idle"])}. From sad: {" → ".join(I["rive_state_sequence_from_sad"])}. The machine returns to the mood that was set.

## Moods

""" + "\n".join(f"- `{k}` → entered {', '.join(v)}" for k, v in out["moods"].items()) + """

## No pops

Rive, 60 fps frames across a mood switch. Baseline is the worst single-frame change when there is no switch (the source mood carrying on, or the destination mood already running). A pop is a frame that changes more than 1.25 × baseline + 2 points.

| Switch | Mix starts after | Worst frame during switch | Baseline (no switch) | A hard cut would change | Pop |
|---|---|---|---|---|---|
""" + "\n".join(f"| {k.replace('-', ' → ')} | {v['latency_ms']} ms | {v['worst_frame_changed_pct']}% | {v['baseline_changed_pct']}% | {v['hard_cut_changed_pct']}% | {'YES' if v['pop'] else 'no'} |" for k, v in tr.items()) + """

States with a full turn wait for the end of their loop before mixing out (Rive blends angles linearly, so a mix during a 360° turn would jump): """ + (", ".join(f"`{s}`" for s in json.loads((ROOT / "assets/characters" / name / "exports/rive" / f"{name}.rive-inputs.json").read_text()).get("exitAtLoopEnd", [])) or "none") + """.

GSAP rig, all 56 state pairs stepped frame by frame in the browser:

""" + "\n".join(f"- {k}: {v}" for k, v in gsap_pop.items()) + "\n"
(dest / "EVIDENCE.md").write_text(md)
print(f"{name}: evidence {P(out['pass'])} " + " ".join(f"{k}={'ok' if v else 'FAIL'}" for k, v in verdict.items()))
