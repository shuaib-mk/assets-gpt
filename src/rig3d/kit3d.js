/**
 * 3D character kit: builder, clay materials, eyes, mouths, cheeks, contact shadow, FX,
 * loop helpers, and the standard mood states. Everything a 3D character shares, so
 * a character file only holds its own body, props, palette and motion.
 *
 * Units: ground at y = 0, characters about 2.2 tall, facing +z (the camera).
 * Authoring: joint pivots and mesh positions are written in one character space;
 * the builder converts them to parent-relative transforms.
 * Rotation channels are degrees. For a side arm hanging down, raising the arm
 * out and up is rz NEGATIVE on the left (-x) arm and rz POSITIVE on the right (+x) arm.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { gsap } from "gsap";

export const STAGE = {
  fov: 30,
  camPos: [0, 1.75, 7.4],
  camTarget: [0, 1.18, 0],
  envIntensity: 0.5,
  hemi: 0.95,
  key: 2.3,
  keyPos: [-3.2, 5, 4.2], // top-left-front, like the 2D cast
  rim: 0.7,
  rimPos: [3, 2.5, -3.5],
};

export const FX3 = { gold: "#FFC800", sky: "#1CB0F6", blush: "#FF9DB8", orange: "#FF9600", green: "#9DEB4F", white: "#FFFFFF", ink: "#23303B", cloud: "#DDE5EC" };
const D2R = Math.PI / 180;

// ------------------------------------------------------------------ materials
const matCache = new Map();
/** Clay: soft-shaded mass with a glossy clearcoat highlight. */
export function clay(color, o = {}) {
  const key = `clay:${color}:${o.rough ?? 0.42}:${o.coat ?? 0.65}:${o.emissive ?? ""}`;
  if (matCache.has(key) && !o.fresh) return matCache.get(key);
  const m = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    roughness: o.rough ?? 0.42,
    metalness: 0,
    clearcoat: o.coat ?? 0.65,
    clearcoatRoughness: 0.22,
    ...(o.emissive ? { emissive: new THREE.Color(o.emissive), emissiveIntensity: o.emissiveIntensity ?? 0.6 } : {}),
  });
  m.name = o.name || `clay-${color}`;
  matCache.set(key, m);
  return m;
}
export const ink = () => clay(FX3.ink, { rough: 0.3, coat: 0.8, name: "ink" });
export const glint = () => {
  if (!matCache.has("glint")) {
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff });
    m.name = "glint";
    matCache.set("glint", m);
  }
  return matCache.get("glint");
};
export const eyeWhite = () => clay("#FFFFFF", { rough: 0.18, coat: 1, name: "eye-white" });
export const blush = () => clay(FX3.blush, { rough: 0.7, coat: 0, name: "blush" });

// ------------------------------------------------------------------ geometry
const SEG = { w: 40, h: 28 };
// Geometry is cached by its arguments so repeated parts share one buffer in the .glb.
// Spheres are one unit sphere per segment count, scaled by the mesh (see B.mesh).
const geoCache = new Map();
const cached = (key, make) => {
  if (!geoCache.has(key)) geoCache.set(key, make());
  return geoCache.get(key);
};
const unit = (g, r) => ({ __unit: g, r });
export const geo = {
  sphere: (r = 1, w = SEG.w, h = SEG.h, ...a) => unit(cached(`s:${w}:${h}:${a.join(",")}`, () => new THREE.SphereGeometry(1, w, h, ...a)), r),
  capsule: (r, len) => cached(`c:${r}:${len}`, () => new THREE.CapsuleGeometry(r, len, 10, 28)),
  box: (w, h, d, r = 0.1) => cached(`b:${w}:${h}:${d}:${r}`, () => new RoundedBoxGeometry(w, h, d, 4, r)),
  cyl: (rt, rb, h, seg = 40) => cached(`y:${rt}:${rb}:${h}:${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1)),
  cone: (r, h, seg = 32) => cached(`o:${r}:${h}:${seg}`, () => new THREE.ConeGeometry(r, h, seg, 1)),
  torus: (R, t, arc = Math.PI * 2) => cached(`t:${R}:${t}:${arc}`, () => new THREE.TorusGeometry(R, t, 12, 40, arc)),
  lathe: (pts, seg = 64) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg),
  /** Extruded flat shape from [x, y] points (closed), depth d, bevel b. */
  extrude: (pts, d = 0.05, b = 0.02) => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 16 });
    g.translate(0, 0, -d / 2);
    return g;
  },
  /** Tube along a smooth curve through [x, y, z] points (character space: mesh with p: [0, 0, 0]). */
  tube: (pts, r = 0.05, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), 48, r, 12, closed),
  /** Tube that tapers from r0 to r1 along a smooth curve (character space: mesh with p: [0, 0, 0]). Capped ends. */
  taper: (pts, r0, r1, seg = 32) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const radial = 14;
    const g = new THREE.TubeGeometry(curve, seg, 1, radial, false);
    const pos = g.attributes.position;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, c = curve.getPointAt(t), r = r0 + (r1 - r0) * t;
      for (let j = 0; j <= radial; j++) {
        const k = i * (radial + 1) + j;
        pos.setXYZ(k, c.x + (pos.getX(k) - c.x) * r, c.y + (pos.getY(k) - c.y) * r, c.z + (pos.getZ(k) - c.z) * r);
      }
    }
    g.computeVertexNormals();
    return g;
  },
  star4: (r = 0.1) => {
    const k = r * 0.22;
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 2;
      const rr = i % 2 ? k : r;
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    return geo.extrude(pts, 0.02, 0.012);
  },
  star5: (R = 0.1, r = R * 0.48) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 5;
      pts.push([Math.cos(a) * (i % 2 ? r : R), Math.sin(a) * (i % 2 ? r : R)]);
    }
    return geo.extrude(pts, 0.03, 0.012);
  },
};

// ------------------------------------------------------------------ builder
export function createBuilder(name) {
  const root = new THREE.Group();
  root.name = `${name}`;
  const joints = {};
  const pivots = { root: [0, 0, 0] };
  const objects = { root };
  const B = {
    root,
    joints,
    /** Joint with its pivot in character space. Rest transform: identity. */
    joint(jname, parent = "root", pivot = [0, 0, 0]) {
      if (joints[jname]) throw new Error(`${name}: duplicate joint ${jname}`);
      const par = objects[parent];
      if (!par) throw new Error(`${name}: joint ${jname} has unknown parent ${parent}`);
      const g = new THREE.Group();
      g.name = jname;
      const pp = pivots[parent];
      const base = { x: pivot[0] - pp[0], y: pivot[1] - pp[1], z: pivot[2] - pp[2] };
      g.userData.base = base;
      g.position.set(base.x, base.y, base.z);
      par.add(g);
      joints[jname] = g;
      objects[jname] = g;
      pivots[jname] = pivot;
      return jname;
    },
    /** Mesh on a joint, position in character space, rotation in degrees, scale per axis. */
    mesh(parent, geometry, material, o = {}) {
      const r = geometry.__unit ? geometry.r : 1;
      const m = new THREE.Mesh(geometry.__unit || geometry, material);
      const pp = pivots[parent];
      const p = o.p || pp;
      m.position.set(p[0] - pp[0], p[1] - pp[1], p[2] - pp[2]);
      if (o.r) m.rotation.set(o.r[0] * D2R, o.r[1] * D2R, o.r[2] * D2R, o.order || "XYZ");
      const sc = o.s === undefined ? [1, 1, 1] : Array.isArray(o.s) ? o.s : [o.s, o.s, o.s];
      m.scale.set(sc[0] * r, sc[1] * r, sc[2] * r);
      m.name = o.name || `${parent}-mesh-${objects[parent].children.length}`;
      if (o.noHit) m.userData.noHit = true;
      objects[parent].add(m);
      return m;
    },
    pivot: (j) => pivots[j],
  };
  return B;
}

/** Unit vector pointing out of a sphere of center c toward point p (for placing features on a surface). */
export function onSurface(center, radius, dir, squash = [1, 1, 1]) {
  const v = new THREE.Vector3(...dir).normalize();
  return [center[0] + v.x * radius * squash[0], center[1] + v.y * radius * squash[1], center[2] + v.z * radius * squash[2]];
}
/** Yaw (deg) so a feature at x faces out of a body centred at cx (eyes, cheeks on a round head). */
export const faceYaw = (x, cx = 0, spread = 1) => Math.atan2(x - cx, 1) * (180 / Math.PI) * 0.6 * spread;

// ------------------------------------------------------------------ eyes
/**
 * Big oval eyes with two glints, pose lids, blink, happy arcs and closed arcs.
 * @param {{parent:string, cx:[number,number], y:number, z:number, rx?:number, ry?:number,
 *          lid:THREE.Material, yaw?:number, depth?:number}} o
 */
export function eyes(B, o) {
  const rx = o.rx ?? 0.17, ry = o.ry ?? 0.21, k = rx / 0.17, depth = o.depth ?? 0.42;
  const rest = {};
  ["left", "right"].forEach((side, i) => {
    const x = o.cx[i], y = o.y, z = o.z;
    const yaw = (o.yaw ?? 14) * (i ? 1 : -1);
    B.joint(`${side}-eye`, Array.isArray(o.parent) ? o.parent[i] : o.parent, [x, y, z]); // one parent, or one per eye (eye stalks)
    B.joint(`${side}-blink`, `${side}-eye`, [x, y, z]);
    B.joint(`${side}-eye-open`, `${side}-blink`, [x, y, z]);
    B.mesh(`${side}-eye-open`, geo.sphere(1), eyeWhite(), { s: [rx, ry, rx * depth], r: [0, yaw, 0], name: `${side}-sclera` });
    const fz = z + rx * depth * 0.82;
    const px = x + Math.sin(yaw * D2R) * rx * depth * 0.6;
    B.joint(`${side}-pupil`, `${side}-eye-open`, [px, y - ry * 0.05, fz]);
    B.mesh(`${side}-pupil`, geo.sphere(1), ink(), { p: [px, y - ry * 0.05, fz], s: [rx * 0.6, ry * 0.58, rx * 0.25], r: [0, yaw, 0], name: `${side}-pupil-ball` });
    B.mesh(`${side}-pupil`, geo.sphere(1, 16, 12), glint(), { p: [px - rx * 0.24, y + ry * 0.2, fz + rx * 0.16], s: rx * 0.22, name: `${side}-glint-a` });
    B.mesh(`${side}-pupil`, geo.sphere(1, 12, 8), glint(), { p: [px + rx * 0.22, y - ry * 0.28, fz + rx * 0.14], s: rx * 0.1, name: `${side}-glint-b` });
    // pose lid: the upper half of a shell in skin colour, scaled down from the top of the
    // eye (sy 0 = open, 1 = covers the top half), tilted with rz for sad / squint
    B.joint(`${side}-eyelid`, `${side}-eye`, [x, y + ry * 1.1, z]);
    B.mesh(`${side}-eyelid`, geo.sphere(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), o.lid, { p: [x, y, z], s: [rx * 1.14, ry * 1.12, rx * depth * 1.95], r: [0, yaw, 0], name: `${side}-lid-shell` });
    // arcs
    B.joint(`${side}-eye-happy`, `${side}-eye`, [x, y, z]);
    B.mesh(`${side}-eye-happy`, geo.torus(rx * 0.85, 0.032 * k, Math.PI), ink(), { p: [x, y - ry * 0.25, fz - 0.02], r: [0, yaw, 0], name: `${side}-arc-happy` });
    B.joint(`${side}-eye-closed`, `${side}-eye`, [x, y, z]);
    B.mesh(`${side}-eye-closed`, geo.torus(rx * 0.8, 0.03 * k, Math.PI), ink(), { p: [x, y + ry * 0.15, fz - 0.02], r: [0, yaw, 180], name: `${side}-arc-closed` });
    Object.assign(rest, {
      [`${side}-eye`]: { x: 0, sx: 1 },
      [`${side}-blink`]: { sy: 1 },
      [`${side}-eye-open`]: { s: 1, sx: 1, sy: 1 },
      [`${side}-pupil`]: { s: 1 },
      [`${side}-eyelid`]: { s: 0.001, sy: 1, rz: 0 },
      [`${side}-eye-happy`]: { s: 0.001 },
      [`${side}-eye-closed`]: { s: 0.001 },
    });
  });
  return { rest, look: { x: rx * 0.32, y: ry * 0.3 } };
}
export const pair3 = (base, o) => ({ [`left-${base}`]: o, [`right-${base}`]: o });
export const EYES3 = {
  happy: { ...pair3("eye-open", { s: 0.001 }), ...pair3("eye-happy", { s: 1 }) },
  closed: { ...pair3("eye-open", { s: 0.001 }), ...pair3("eye-closed", { s: 1 }) },
  wide: { ...pair3("eye-open", { s: 1.16 }), ...pair3("pupil", { s: 0.62 }) },
  sad: { "left-eyelid": { s: 1, sy: 0.62, rz: -14 }, "right-eyelid": { s: 1, sy: 0.62, rz: 14 } },
  squint: { "right-eyelid": { s: 1, sy: 0.5, rz: 6 } },
};

// ------------------------------------------------------------------ mouth
export const MOUTH_SHAPES = ["smile", "grin", "open", "o", "frown", "hmm", "scared"];
/** Mouth shapes as separate meshes; the engine scales the active one in and the rest out. */
export function mouth(B, o) {
  const { parent, p, s = 1, tongue = FX3.blush } = o;
  const k = s;
  const dark = ink();
  const tg = clay(tongue, { rough: 0.5, coat: 0.3, name: "tongue" });
  B.joint("mouth", parent, p);
  const half = (r, sy, name) => {
    B.joint(`mouth-${name}`, "mouth", p);
    B.mesh(`mouth-${name}`, geo.sphere(1, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), dark, { s: [r * 1.35 * k, r * sy * 0.7 * k, r * 0.45 * k], r: [-8, 0, 0] });
    if (name !== "smile") B.mesh(`mouth-${name}`, geo.sphere(1, 24, 12), tg, { p: [p[0], p[1] - r * sy * k * 0.62, p[2] + r * 0.12 * k], s: [r * 0.55 * k, r * 0.25 * k, r * 0.3 * k] });
  };
  B.joint("mouth-smile", "mouth", p);
  B.mesh("mouth-smile", geo.torus(0.1 * k, 0.026 * k, Math.PI), dark, { p: [p[0], p[1] + 0.05 * k, p[2]], r: [0, 0, 180] });
  half(0.18, 0.85, "grin");
  B.joint("mouth-open", "mouth", p);
  B.mesh("mouth-open", geo.sphere(1, 32, 20), dark, { s: [0.13 * k, 0.16 * k, 0.06 * k] });
  B.mesh("mouth-open", geo.sphere(1, 20, 12), tg, { p: [p[0], p[1] - 0.08 * k, p[2] + 0.03 * k], s: [0.08 * k, 0.04 * k, 0.04 * k] });
  B.joint("mouth-o", "mouth", p);
  B.mesh("mouth-o", geo.sphere(1, 24, 16), dark, { s: [0.06 * k, 0.07 * k, 0.04 * k] });
  B.joint("mouth-frown", "mouth", p);
  B.mesh("mouth-frown", geo.torus(0.085 * k, 0.026 * k, Math.PI), dark, { p: [p[0], p[1] - 0.06 * k, p[2]] });
  B.joint("mouth-hmm", "mouth", p);
  B.mesh("mouth-hmm", geo.capsule(0.024 * k, 0.11 * k), dark, { r: [0, 0, 82] });
  B.joint("mouth-scared", "mouth", p);
  B.mesh("mouth-scared", geo.sphere(1, 32, 20), dark, { s: [0.15 * k, 0.13 * k, 0.06 * k] });
  return { rest: { mouth: { x: 0, y: 0, rz: 0, s: 1, sx: 1, sy: 1 } } };
}

/** Round blush patches on the cheeks. */
export function cheeks3(B, parent, pts, r = 0.1) {
  pts.forEach((p, i) => {
    const side = i ? "right" : "left";
    B.joint(`${side}-cheek`, parent, p);
    B.mesh(`${side}-cheek`, geo.sphere(1, 24, 16), blush(), { s: [r, r * 0.6, r * 0.32], r: [0, (i ? 1 : -1) * 28, 0] });
  });
  return { rest: { "left-cheek": { s: 0.9 }, "right-cheek": { s: 0.9 } } };
}

// ------------------------------------------------------------------ contact shadow
let shadowTex = null;
function shadowTexture() {
  if (shadowTex) return shadowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, "rgba(35,48,59,0.36)");
  rg.addColorStop(0.55, "rgba(35,48,59,0.16)");
  rg.addColorStop(1, "rgba(35,48,59,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, 128, 128);
  shadowTex = new THREE.CanvasTexture(c);
  shadowTex.colorSpace = THREE.SRGBColorSpace;
  return shadowTex;
}
export function shadow3(B, rx = 1.0, rz = 0.55) {
  B.joint("shadow", "root", [0, 0.002, 0]);
  const m = new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false });
  m.name = "contact-shadow";
  B.mesh("shadow", new THREE.PlaneGeometry(2, 2), m, { r: [-90, 0, 0], s: [rx, rz, 1], noHit: true, name: "shadow-plane" });
  return { rest: { shadow: { s: 1 } } };
}
/** onRender: shrink the contact shadow as the rig lifts. */
export const shadowFollows3 = (part = "rig") => ({ P }) => {
  const lift = Math.max(0, P[part].y);
  const k = Math.min(lift, 0.9) / 0.9;
  P.shadow.s = 1 - k * 0.45;
};

// ------------------------------------------------------------------ FX
export const CONFETTI3 = Array.from({ length: 14 }, (_, i) => i);
export function fx3(B, o) {
  const rest = {};
  const hide = (n, extra = {}) => (rest[n] = { s: 0.001, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, ...extra });
  const gold = clay(FX3.gold, { rough: 0.3, coat: 0.8, emissive: FX3.gold, emissiveIntensity: 0.35, name: "fx-gold" });
  o.sparkles.forEach((p, i) => {
    B.joint(`sparkle-${i + 1}`, "root", p);
    B.mesh(`sparkle-${i + 1}`, geo.star4(p[3] ?? 0.12), gold);
    hide(`sparkle-${i + 1}`);
  });
  const blue = clay(FX3.sky, { rough: 0.2, coat: 1, name: "fx-drop" });
  const drop = (n, p) => {
    B.joint(n, o.dropParent || "root", p);
    B.mesh(n, geo.sphere(0.055, 24, 16), blue, { p: [p[0], p[1] - 0.02, p[2]] });
    B.mesh(n, geo.cone(0.05, 0.09, 24), blue, { p: [p[0], p[1] + 0.045, p[2]] });
    hide(n);
  };
  drop("tear", o.tear);
  drop("sweat", o.sweat);
  const cloud = clay(FX3.white, { rough: 0.5, coat: 0.3, name: "fx-cloud" });
  o.dots.forEach((p, i) => {
    B.joint(`dot-${i + 1}`, "root", p);
    B.mesh(`dot-${i + 1}`, geo.sphere(p[3] ?? 0.06, 24, 16), cloud);
    hide(`dot-${i + 1}`);
  });
  const zmat = clay(o.zColor || FX3.ink, { rough: 0.35, coat: 0.6, name: "fx-z" });
  const Z = [[-0.08, 0.08], [0.08, 0.08], [-0.08, -0.08], [0.08, -0.08]];
  for (let i = 1; i <= 3; i++) {
    B.joint(`z-${i}`, "root", o.z);
    const zg = geo.tube(Z.map(([x, y]) => [o.z[0] + x, o.z[1] + y, o.z[2]]), 0.022);
    B.mesh(`z-${i}`, zg, zmat, { p: [0, 0, 0] }); // tube is built in character space
    hide(`z-${i}`);
  }
  const cols = [FX3.gold, FX3.sky, FX3.blush, FX3.green, FX3.orange].map((c) => clay(c, { rough: 0.35, coat: 0.6, name: `confetti-${c}` }));
  CONFETTI3.forEach((i) => {
    B.joint(`confetti-${i}`, "root", o.confetti);
    B.mesh(`confetti-${i}`, i % 3 === 0 ? geo.sphere(0.04, 12, 8) : geo.box(0.05, 0.1, 0.02, 0.008), cols[i % 5]);
    hide(`confetti-${i}`);
  });
  return { rest };
}
export const SPARKLES3_ON = { "sparkle-1": { s: 1 }, "sparkle-2": { s: 1 } };

// ------------------------------------------------------------------ loop helpers
export const sq3 = (a) => ({ sy: 1 - a, sx: 1 + a * 0.5, sz: 1 + a * 0.5 });
export const loops3 = {
  sparkles(tl, P, dur = 1) {
    const s = [P["sparkle-1"], P["sparkle-2"]];
    tl.to(s, { keyframes: [{ s: 0.6, duration: dur / 2, ease: "sine.inOut" }, { s: 1, duration: dur / 2, ease: "sine.inOut" }], rz: 90, duration: dur, ease: "none" }, 0);
    tl.set(s, { rz: 0 }, dur);
  },
  tear(tl, P, t0 = 0.4, fall = 0.3) {
    tl.to(P.tear, { s: 1, duration: 0.3, ease: "back.out(2)" }, t0)
      .to(P.tear, { y: -fall, duration: 1.6, ease: "power1.in" }, t0)
      .to(P.tear, { s: 0.001, duration: 0.3, ease: "power2.in" }, t0 + 1.3)
      .set(P.tear, { y: 0 }, t0 + 2.5);
  },
  thought(tl, P) {
    ["dot-1", "dot-2", "dot-3"].forEach((d, i) => {
      tl.to(P[d], { s: 1, duration: 0.35, ease: "back.out(3)" }, 0.2 + i * 0.3);
      tl.to(P[d], { y: 0.04, duration: 0.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.9 + i * 0.12);
      tl.to(P[d], { s: 0.001, duration: 0.3, ease: "power2.in" }, 2.3 + i * 0.06);
    });
  },
  zzz(tl, P, dur = 3.6) {
    const zs = [P["z-1"], P["z-2"], P["z-3"]];
    const rise = gsap.parseEase("power1.out"), grow = gsap.parseEase("power2.out");
    const life = dur * (2 / 3), gap = dur / 6;
    const phase = { p: 0 };
    tl.to(phase, {
      p: 1,
      duration: dur,
      ease: "none", // phase driver only; each Z's motion is eased below
      onUpdate: () => zs.forEach((z, i) => {
        const lp = ((((phase.p * dur - i * gap) % dur) + dur) % dur) / life;
        if (lp >= 1) return Object.assign(z, { s: 0.001 });
        const fade = lp < 0.2 ? lp / 0.2 : lp > 0.7 ? (1 - lp) / 0.3 : 1;
        Object.assign(z, { x: 0.32 * lp + 0.05 * Math.sin(lp * Math.PI * 2), y: 0.6 * rise(lp), rz: 10 - 20 * lp, s: Math.max(0.001, (0.55 + 0.55 * grow(lp)) * (1 + i * 0.12) * fade * fade * (3 - 2 * fade)) });
      }),
    }, 0);
  },
  confetti(tl, P, rand, t0 = 0.4, power = 1) {
    const spread = CONFETTI3.map(() => ({}));
    tl.call(() => spread.forEach((s) => {
      const a = Math.PI / 2 + (rand() - 0.5) * 2.4;
      const d = (0.95 + rand() * 0.5) * power;
      Object.assign(s, { dx: Math.cos(a) * d * 1.1, dy: Math.sin(a) * d * 0.7, dz: (rand() - 0.3) * 0.8, rx: (rand() - 0.5) * 900, rz: (rand() - 0.5) * 900, sc: 0.7 + rand() * 0.5 });
    }), null, 0);
    CONFETTI3.forEach((i) => {
      const el = P[`confetti-${i}`], s = spread[i];
      tl.set(el, { x: 0, y: 0, z: 0, rx: 0, rz: 0, s: () => s.sc }, t0);
      tl.to(el, { x: () => s.dx, z: () => s.dz, duration: 1.3, ease: "power2.out" }, t0);
      tl.to(el, { y: () => s.dy, duration: 0.45, ease: "power2.out" }, t0);
      tl.to(el, { y: () => s.dy - 1.4, duration: 0.95, ease: "power2.in" }, t0 + 0.45);
      tl.to(el, { rx: () => s.rx, rz: () => s.rz, duration: 1.4, ease: "power1.out" }, t0);
      tl.to(el, { s: 0.001, duration: 0.3, ease: "power2.in" }, t0 + 1.05 + (i % 4) * 0.08);
    });
  },
  /** Sway a floppy part on one channel, seamless over dur. */
  sway(tl, el, amp, dur, t0 = 0, base = 0, ch = "rz") {
    tl.to(el, { keyframes: [{ [ch]: base + amp, duration: dur / 4, ease: "sine.inOut" }, { [ch]: base - amp, duration: dur / 2, ease: "sine.inOut" }, { [ch]: base, duration: dur / 4, ease: "sine.inOut" }] }, t0);
  },
};

// ------------------------------------------------------------------ standard moods
/**
 * The 8 mood states on the 2D cast's timing grid. Arms rotate on rz (raise out to
 * the sides: left negative, right positive) and swing on rx in walk; walk turns the
 * body to a real side profile (spin ry +-62).
 * @param {object} o  armsRest/armsUp [left, right] rz; chin {part, rx, rz, x, y, z};
 *   wave {part, rz, swing}; flops [{part, amp, ch?, base?}]; hop, jump (units);
 *   legs (bool); pose {state: parts}; extra {state(tl, ctx)}; base (rest rig y)
 */
export function standardStates3D(o) {
  const L = "left-arm", R = "right-arm";
  const flops = o.flops || [];
  const base = o.base ?? 0;
  const P0 = (k) => o.pose?.[k] || {};
  const X = (k, tl, ctx) => o.extra?.[k]?.(tl, ctx);
  const legs = o.legs !== false;
  const hy = (v) => base + v;
  const flopSway = (tl, P, dur, mult = 1) => flops.forEach((f) => P[f.part] && loops3.sway(tl, P[f.part], f.amp * mult, dur, 0, f.base ?? 0, f.ch || "rz"));
  const flopKick = (tl, P, t0, mult = 1) =>
    flops.forEach((f) => {
      const ch = f.ch || "rz", b = f.base ?? 0;
      if (P[f.part]) tl.to(P[f.part], { keyframes: [{ [ch]: b - f.amp * 2 * mult, duration: 0.3, ease: "power2.out" }, { [ch]: b + f.amp * 1.5 * mult, duration: 0.3, ease: "sine.inOut" }, { [ch]: b - f.amp * 0.6 * mult, duration: 0.2, ease: "sine.inOut" }, { [ch]: b, duration: 0.2, ease: "sine.out" }] }, t0);
    });
  const up = (i, d = 0) => o.armsUp[i] + (i ? d : -d);
  const cheeks = (s) => ({ "left-cheek": { s }, "right-cheek": { s } });

  return {
    idle: {
      duration: 4,
      pose: { parts: { ...P0("idle") } },
      loop(tl, ctx) {
        const { P, look, blinkAt } = ctx;
        tl.to(P.rig, { sy: 1.025, sx: 0.99, sz: 0.99, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        tl.to(P[L], { rz: `-=4`, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        tl.to(P[R], { rz: `+=4`, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        flopSway(tl, P, 4);
        tl.to(look, { x: -0.75, y: -0.12, duration: 0.36, ease: "power2.inOut" }, 1.1);
        tl.to(P.head, { ry: -16, rz: 4, duration: 0.6, ease: "back.out(2)" }, 1.1);
        tl.to(look, { x: 0.7, y: 0.22, duration: 0.4, ease: "power2.inOut" }, 1.9);
        tl.to(P.head, { ry: 14, rz: -3, duration: 0.6, ease: "back.out(2)" }, 1.9);
        tl.to(look, { x: 0, y: 0, duration: 0.36, ease: "power2.inOut" }, 2.8);
        tl.to(P.head, { ry: 0, rz: 0, duration: 0.6, ease: "power2.inOut" }, 2.8);
        blinkAt(tl, 0.6);
        blinkAt(tl, 3.35);
        X("idle", tl, ctx);
      },
    },
    happy: {
      duration: 1,
      blink: false,
      pose: { morph: { mouth: "grin" }, parts: { ...EYES3.happy, ...cheeks(1.15), [L]: { rz: o.armsUp[0] }, [R]: { rz: o.armsUp[1] }, ...SPARKLES3_ON, ...P0("happy") } },
      loop(tl, ctx) {
        const { P } = ctx;
        tl.to(P.rig, { ...sq3(0.14), duration: 0.12, ease: "power2.out" }, 0)
          .to(P.rig, { ...sq3(-0.1), duration: 0.18, ease: "power2.out" }, 0.12)
          .to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.2, ease: "power1.inOut" }, 0.3)
          .to(P.rig, { ...sq3(-0.06), duration: 0.16, ease: "power2.in" }, 0.5)
          .to(P.rig, { ...sq3(0.15), duration: 0.1, ease: "power2.out" }, 0.66)
          .to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.24, ease: "elastic.out(1.2, 0.5)" }, 0.76);
        tl.to(P.rig, { y: hy(o.hop ?? 0.36), duration: 0.3, ease: "power2.out" }, 0.12).to(P.rig, { y: hy(0), duration: 0.24, ease: "power2.in" }, 0.42);
        tl.to(P[L], { rz: `-=16`, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        tl.to(P[R], { rz: `+=16`, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        flopKick(tl, P, 0);
        loops3.sparkles(tl, P, 1);
        X("happy", tl, ctx);
      },
    },
    sad: {
      duration: 3,
      blink: "slow",
      pose: { look: [0, 0.6], morph: { mouth: "frown" }, parts: { rig: { y: hy(0), ...sq3(0.07) }, head: { rx: 14, y: -0.05 }, ...cheeks(0.001), ...EYES3.sad, [L]: { rz: o.armsRest[0] + 6, rx: 6 }, [R]: { rz: o.armsRest[1] - 6, rx: 6 }, ...P0("sad") } },
      loop(tl, ctx) {
        const { P, blinkAt } = ctx;
        tl.to(P.rig, { sy: 0.925, sx: 1.04, sz: 1.04, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
        tl.to(P.head, { rx: 18, rz: 3, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
        flopSway(tl, P, 3, 0.4);
        loops3.tear(tl, P, 0.4);
        blinkAt(tl, 1.2, 2.6);
        X("sad", tl, ctx);
      },
    },
    celebrate: {
      duration: 2.4,
      blink: false,
      refresh: true,
      pose: { look: [0, -0.3], morph: { mouth: "open" }, parts: { ...EYES3.happy, ...cheeks(1.15), [L]: { rz: up(0, 8) }, [R]: { rz: up(1, 8) }, ...P0("celebrate") } },
      loop(tl, ctx) {
        const { P, rand } = ctx;
        const j = o.jump ?? 0.62;
        tl.to(P.rig, { ...sq3(0.22), duration: 0.22, ease: "power2.out" }, 0);
        tl.to(P[L], { rz: up(0, -30), duration: 0.22, ease: "power2.out" }, 0);
        tl.to(P[R], { rz: up(1, -30), duration: 0.22, ease: "power2.out" }, 0);
        tl.to(P.rig, { y: hy(j), duration: 0.4, ease: "power3.out" }, 0.22).to(P.rig, { y: hy(0), duration: 0.3, ease: "power2.in" }, 0.62);
        tl.to(P.rig, { ...sq3(-0.16), duration: 0.18, ease: "power2.out" }, 0.22)
          .to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.22, ease: "sine.inOut" }, 0.4)
          .to(P.rig, { ...sq3(-0.07), duration: 0.17, ease: "power2.in" }, 0.75)
          .to(P.rig, { ...sq3(0.2), duration: 0.12, ease: "power2.out" }, 0.92)
          .to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.5, ease: "elastic.out(1.1, 0.4)" }, 1.04);
        // a real 3D spin around the vertical axis
        if (o.spin !== false) tl.to(P.spin, { ry: 360, duration: 0.65, ease: "power2.inOut" }, 0.3).set(P.spin, { ry: 0 }, 0.96);
        tl.to(P[L], { rz: up(0, 22), duration: 0.3, ease: "back.out(2)" }, 0.22).to(P[L], { rz: up(0, -8), duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.55).to(P[L], { rz: up(0, 8), duration: 0.25, ease: "power2.out" }, 1.45);
        tl.to(P[R], { rz: up(1, 22), duration: 0.3, ease: "back.out(2)" }, 0.22).to(P[R], { rz: up(1, -8), duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.55).to(P[R], { rz: up(1, 8), duration: 0.25, ease: "power2.out" }, 1.45);
        flopKick(tl, P, 0.22, 1.3);
        tl.to(P.rig, { y: hy(0.16), duration: 0.16, ease: "power2.out" }, 1.7).to(P.rig, { y: hy(0), duration: 0.14, ease: "power2.in" }, 1.86);
        tl.to(P.rig, { ...sq3(0.08), duration: 0.08, ease: "power2.out" }, 2.0).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.3, ease: "back.out(3)" }, 2.08);
        loops3.confetti(tl, P, rand, 0.4);
        X("celebrate", tl, ctx);
      },
    },
    thinking: {
      duration: 3,
      pose: { look: [0.55, -0.75], morph: { mouth: "hmm" }, parts: { head: { rz: -10, ry: 8 }, ...cheeks(0.75), ...EYES3.squint, [o.chin.part]: { rx: o.chin.rx ?? 0, rz: o.chin.rz ?? 0, ry: o.chin.ry ?? 0, x: o.chin.x ?? 0, y: o.chin.y ?? 0, z: o.chin.z ?? 0 }, mouth: { x: -0.05 }, ...P0("thinking") } },
      loop(tl, ctx) {
        const { P, look, blinkAt, mouthTo } = ctx;
        loops3.thought(tl, P);
        tl.to(P.head, { rz: -14, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
        tl.to(P[o.chin.part], { y: (o.chin.y ?? 0) - 0.03, duration: 0.12, yoyo: true, repeat: 3, ease: "power2.inOut" }, 1.0);
        flopSway(tl, P, 3, 0.6);
        tl.to(look, { x: -0.4, y: -0.8, duration: 0.4, ease: "power2.inOut" }, 1.4).to(look, { x: 0.55, y: -0.75, duration: 0.4, ease: "power2.inOut" }, 2.4);
        tl.to(P.mouth, { rz: 12, duration: 0.35, ease: "back.out(2)" }, 1.4).to(P.mouth, { rz: 0, duration: 0.35, ease: "back.out(2)" }, 2.4);
        blinkAt(tl, 2.0);
        X("thinking", tl, ctx);
      },
    },
    wave: {
      duration: 1.2,
      pose: { look: [0.15, 0], morph: { mouth: "grin" }, parts: { spin: { rz: o.wave.part === R ? -5 : 5, ry: o.wave.part === R ? -10 : 10 }, head: { rz: o.wave.part === R ? 4 : -4 }, ...cheeks(1), [o.wave.part]: { rz: o.wave.rz, rx: o.wave.rx ?? 0 }, ...P0("wave") } },
      loop(tl, ctx) {
        const { P, blinkAt } = ctx;
        tl.to(P[o.wave.part], { rz: o.wave.rz + o.wave.swing, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        tl.to(P.spin, { rz: o.wave.part === R ? -2 : 2, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        flopSway(tl, P, 1.2, 1.2);
        tl.to(P.rig, { sy: 1.022, sx: 0.99, sz: 0.99, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
        blinkAt(tl, 0.5);
        X("wave", tl, ctx);
      },
    },
    walk: {
      duration: 0.9,
      pose: ({ dir }) => ({
        look: [0.15 * dir, 0],
        parts: {
          spin: { ry: 62 * dir }, // a true side profile
          rig: { y: hy(0), ...sq3(0.035) },
          ...(legs ? { "left-leg": { rx: -26 }, "right-leg": { rx: 26 } } : {}),
          [L]: { rz: o.armsRest[0], rx: 22 },
          [R]: { rz: o.armsRest[1], rx: -22 },
          ...(typeof o.pose?.walk === "function" ? o.pose.walk(dir) : P0("walk")),
        },
      }),
      loop(tl, ctx) {
        const { P, dir, blinkAt } = ctx;
        const h = 0.225;
        const swing = (el, ch, from, to) => tl.to(el, { keyframes: [{ [ch]: to, duration: 2 * h, ease: "sine.inOut" }, { [ch]: from, duration: 2 * h, ease: "sine.inOut" }] }, 0);
        if (legs) {
          swing(P["left-leg"], "rx", -26, 26);
          swing(P["right-leg"], "rx", 26, -26);
          tl.to(P["right-leg"], { y: 0.06, duration: h, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
          tl.to(P["left-leg"], { y: 0.06, duration: h, yoyo: true, repeat: 1, ease: "sine.inOut" }, 2 * h);
        }
        swing(P[L], "rx", 22, -22);
        swing(P[R], "rx", -22, 22);
        [0, 2 * h].forEach((t) => {
          tl.to(P.rig, { y: hy(0.06), sy: 1.02, sx: 0.985, sz: 0.985, duration: h, ease: "power2.out" }, t).to(P.rig, { y: hy(0), ...sq3(0.035), duration: h, ease: "power2.in" }, t + h);
        });
        flops.forEach((f) => P[f.part] && tl.to(P[f.part], { [f.ch || "rz"]: (f.base ?? 0) - f.amp * 1.4, duration: h, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0));
        tl.to(P.head, { rz: 2 * dir, duration: h, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        blinkAt(tl, 0.3);
        X("walk", tl, ctx);
      },
    },
    sleep: {
      duration: 3.6,
      blink: false,
      track: false,
      pose: { look: [0, 0.3], morph: { mouth: "o" }, parts: { rig: { y: hy(0), sy: 0.95, sx: 1.03, sz: 1.03 }, head: { rx: 10, rz: 8, y: -0.04 }, ...cheeks(0.8), ...EYES3.closed, [L]: { rz: o.armsRest[0] + 6 }, [R]: { rz: o.armsRest[1] - 6 }, ...P0("sleep") } },
      loop(tl, ctx) {
        const { P } = ctx;
        tl.to(P.rig, { sy: 0.985, sx: 1.02, sz: 1.02, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
        tl.to(P.mouth, { s: 1.35, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
        tl.to(P.head, { rx: 13, rz: 10, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
        flopSway(tl, P, 3.6, 0.3);
        loops3.zzz(tl, P, 3.6);
        X("sleep", tl, ctx);
      },
    },
  };
}

/** Internal drag reactions. */
export function reactions3D(o) {
  const legs = o.legs !== false;
  return {
    dragged: {
      internal: true,
      duration: 0.8,
      pose: { look: [0, -0.2], morph: { mouth: "o" }, parts: { ...pair3("eye-open", { s: 1.06 }), "left-arm": { rz: o.armsOut[0] }, "right-arm": { rz: o.armsOut[1] }, ...(legs ? { "left-leg": { rx: 10 }, "right-leg": { rx: -10 } } : {}), rig: { ...sq3(-0.05) }, ...(o.extra?.dragged || {}) } },
      loop(tl, { P }) {
        if (legs) {
          tl.to(P["left-leg"], { rx: -10, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
          tl.to(P["right-leg"], { rx: 10, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        } else {
          tl.to(P["left-arm"], { rz: "-=10", duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
          tl.to(P["right-arm"], { rz: "+=10", duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        }
      },
    },
    scared: {
      internal: true,
      duration: 0.4,
      blink: false,
      pose: { look: [0, 0], morph: { mouth: "scared" }, parts: { rig: { ...sq3(-0.06) }, "left-cheek": { s: 0.001 }, "right-cheek": { s: 0.001 }, ...EYES3.wide, "left-arm": { rz: o.armsUp[0] }, "right-arm": { rz: o.armsUp[1] }, sweat: { s: 1 }, ...(o.extra?.scared || {}) } },
      loop(tl, { P }) {
        tl.to(P["left-arm"], { rz: o.armsUp[0] + 25, duration: 0.1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        tl.to(P["right-arm"], { rz: o.armsUp[1] - 25, duration: 0.1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        tl.to(P.spin, { rz: 2.5, duration: 0.05, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0);
        tl.to(P.sweat, { y: -0.1, duration: 0.4, ease: "power1.in" }, 0);
      },
    },
  };
}

export const pokeIntro3 = ({ P }) =>
  gsap.timeline().to(P.rig, { ...sq3(0.26), y: 0, duration: 0.09, ease: "power2.out" }).to(P.rig, { ...sq3(-0.14), y: 0.22, duration: 0.18, ease: "power2.out" }).to(P.rig, { ...sq3(0.1), y: 0, duration: 0.16, ease: "power2.in" }).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.45, ease: "elastic.out(1, 0.45)" });
export const landIntro3 = ({ P }) => gsap.timeline().to(P.rig, { ...sq3(0.18), y: 0, duration: 0.1, ease: "power2.out" }).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" });

export const BASE_EASING3 = {
  default: ["power2.inOut", 1],
  rig: ["elastic.out(1, 0.55)", 1.5],
  head: ["back.out(1.6)", 1],
  spin: ["back.out(1.4)", 1.1],
  "left-arm": ["back.out(1.7)", 1.1],
  "right-arm": ["back.out(1.7)", 1.1],
  "left-eye-happy": ["back.out(2.5)", 0.9],
  "right-eye-happy": ["back.out(2.5)", 0.9],
  "left-eye-closed": ["back.out(2)", 1.2],
  "right-eye-closed": ["back.out(2)", 1.2],
};

/** Standard joint scaffold every 3D character starts from: root > shadow, rig > spin. */
export function scaffold3(B, { shadow = [1.0, 0.55] } = {}) {
  const sh = shadow3(B, ...shadow);
  B.joint("rig", "root", [0, 0, 0]); // squash/stretch from the feet
  B.joint("spin", "rig", [0, 1.0, 0]);
  return { rest: { ...sh.rest, rig: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1 }, spin: { rx: 0, ry: 0, rz: 0 } } };
}
