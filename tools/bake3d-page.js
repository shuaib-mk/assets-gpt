// In-browser half of the 3D exporter. Mounts a 3D character in bake mode, samples
// every joint transform per frame by seeking each state's GSAP timeline, builds one
// glTF AnimationClip per state, and exports a binary .glb with GLTFExporter.
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

const MODULES = import.meta.glob("../assets/characters3d/*/*.js");
const q = new URLSearchParams(location.search);
const asset = q.get("asset");
const FPS = Number(q.get("fps") || 60); // keys sampled at 60 fps, then reduced
const key = Object.keys(MODULES).find((k) => k.endsWith(`/${asset}/${asset}.js`));
const desc = (await MODULES[key]()).default;
const host = document.getElementById("host");
const api = desc.create(host, { bake: true, autoplay: false, trackPointer: false, interactive: false, draggable: false, seed: 7, pixelRatio: 1 });
const I = api._internal;
const joints = Object.values(I.joints);
const segments = [...desc.states.map((s) => ({ name: s, state: s })), { name: "walk-left", state: "walk", direction: "left" }];

function setSeg(seg) {
  api.setState(seg.state, { immediate: true, direction: seg.direction });
  I.master.pause();
  return I.loopDuration(seg.state);
}
function seek(t) {
  I.master.time(t);
  I.render();
}
function sample() {
  return joints.map((j) => [...j.position.toArray(), ...j.quaternion.toArray(), ...j.scale.toArray()]);
}

// ---- keyframe reduction: keep a key only if interpolating its neighbours misses it
function reduce(times, vals, stride, tol, isQuat) {
  const n = times.length;
  if (n <= 2) return { times, vals };
  const get = (i) => vals.slice(i * stride, i * stride + stride);
  const keep = [0];
  let a = 0;
  for (let b = 2; b < n; b++) {
    const va = get(a), vb = get(b);
    let ok = true;
    for (let m = a + 1; m < b && ok; m++) {
      const u = (times[m] - times[a]) / (times[b] - times[a]);
      const vm = get(m);
      let lerp = va.map((x, k) => x + (vb[k] - x) * u);
      if (isQuat) {
        const qa = new THREE.Quaternion(...va), qb = new THREE.Quaternion(...vb);
        lerp = qa.clone().slerp(qb, u).toArray();
      }
      for (let k = 0; k < stride; k++) if (Math.abs(lerp[k] - vm[k]) > tol) ok = false;
    }
    if (!ok) {
      keep.push(b - 1);
      a = b - 1;
    }
  }
  keep.push(n - 1);
  return { times: keep.map((i) => times[i]), vals: keep.flatMap((i) => get(i)) };
}

window.__bake3d = {
  segments: segments.map((s) => s.name),
  setSeg: (name) => setSeg(segments.find((s) => s.name === name)),
  seek,
  /** Render frames t0..t0+n-1 at fps and return PNG data URLs. */
  frames(start, n, fps) {
    const c = host.querySelector("canvas");
    const out = [];
    for (let k = 0; k < n; k++) {
      seek((start + k) / fps);
      out.push(c.toDataURL("image/png"));
    }
    return out;
  },
  pivot() {
    const v = new THREE.Vector3(0, 0, 0).project(I.camera);
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 };
  },
  async exportGlb() {
    const data = segments.map((seg) => {
      const dur = setSeg(seg);
      const n = Math.round(dur * FPS);
      const frames = [];
      for (let k = 0; k <= n; k++) {
        seek(k === n ? dur - 1e-4 : k / FPS);
        frames.push(sample());
      }
      return { seg, dur, n, frames };
    });
    // a channel is exported if it moves in any state; then it is keyed in every state
    const moving = joints.map((_, ji) => [0, 1, 2].map((c) => {
      const [o, w] = [[0, 3], [3, 4], [7, 3]][c];
      const ref = data[0].frames[0][ji].slice(o, o + w);
      return data.some((d) => d.frames.some((f) => f[ji].slice(o, o + w).some((v, k) => Math.abs(v - ref[k]) > 1e-4)));
    }));
    let keyCount = 0;
    const clips = data.map(({ seg, dur, n, frames }) => {
      const times = frames.map((_, k) => (k === n ? dur : k / FPS));
      const tracks = [];
      joints.forEach((j, ji) => {
        const spec = [["position", 0, 3, THREE.VectorKeyframeTrack, 0.0015, false], ["quaternion", 3, 4, THREE.QuaternionKeyframeTrack, 0.0012, true], ["scale", 7, 3, THREE.VectorKeyframeTrack, 0.002, false]];
        spec.forEach(([prop, o, w, Track, tol, isQ], c) => {
          if (!moving[ji][c]) return;
          const vals = frames.flatMap((f) => f[ji].slice(o, o + w));
          const r = reduce(times, vals, w, tol, isQ);
          keyCount += r.times.length;
          tracks.push(new Track(`${j.name}.${prop}`, r.times, r.vals));
        });
      });
      return new THREE.AnimationClip(seg.name, dur, tracks);
    });
    setSeg(segments[0]);
    seek(0);
    const ab = await new GLTFExporter().parseAsync(I.root, { binary: true, animations: clips, onlyVisible: false });
    const bytes = new Uint8Array(ab);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return { b64: btoa(bin), clips: clips.map((c) => ({ name: c.name, duration: c.duration, tracks: c.tracks.length })), keyCount, joints: joints.length };
  },
};
window.__bake3dReady = true;
