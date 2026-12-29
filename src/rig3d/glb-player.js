/**
 * Plays an exported character .glb with the same controls as the Rive state machine:
 * mood (cross-faded clips), poke (signature once, then back to the mood) and lookAt
 * (pupil offset). Standard three.js only: GLTFLoader + AnimationMixer.
 *
 *   import { loadCharacterGlb } from "./src/rig3d/glb-player.js";
 *   const bear = await loadCharacterGlb("bear.glb", document.querySelector("#host"));
 *   bear.setMood("happy"); bear.poke(); bear.lookAt(0.8, -0.2);
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { makeStage, sharedRenderer } from "./character3d.js";

export async function loadCharacterGlb(url, container, opts = {}) {
  const gltf = await new GLTFLoader().loadAsync(url);
  return createGlbPlayer(gltf, container, opts);
}

export function createGlbPlayer(gltf, container, { mood = "idle", fade = 0.38, look = { x: 0.051, y: 0.056 }, autoplay = true } = {}) {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "display:block;width:100%;height:100%";
  container.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const scene = new THREE.Scene();
  const camera = makeStage(scene);
  const model = gltf.scene;
  scene.add(model);
  const mixer = new THREE.AnimationMixer(model);
  const clips = Object.fromEntries(gltf.animations.map((c) => [c.name, c]));
  const actions = Object.fromEntries(gltf.animations.map((c) => [c.name, mixer.clipAction(c)]));
  const pupils = ["left-pupil", "right-pupil"].map((n) => model.getObjectByName(n)).filter(Boolean);
  const gaze = { x: 0, y: 0 };
  let current = null;
  let moodName = mood;
  let pokeTimer = 0;

  function fadeTo(name, d = fade, once = false) {
    const next = actions[name];
    if (!next) throw new Error(`no clip "${name}" (have ${Object.keys(actions).join(", ")})`);
    next.reset();
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    next.clampWhenFinished = once;
    next.enabled = true;
    next.setEffectiveWeight(1);
    if (current && current !== next && d > 0) current.crossFadeTo(next, d, false);
    next.play();
    if (current && current !== next && d <= 0) current.stop();
    current = next;
  }
  const api = {
    clips: Object.keys(clips),
    mixer,
    scene,
    camera,
    model,
    canvas,
    get mood() {
      return moodName;
    },
    setMood(name) {
      moodName = name;
      if (!pokeTimer) fadeTo(name);
      return api;
    },
    poke() {
      if (!actions.signature) return api;
      fadeTo("signature", 0.16, true);
      pokeTimer = clips.signature.duration;
      return api;
    },
    /** Gaze in -1..1 (x right, y down). */
    lookAt(x, y) {
      gaze.x = Math.max(-1, Math.min(1, x));
      gaze.y = Math.max(-1, Math.min(1, y));
      return api;
    },
    /** Advance by dt seconds and draw (called automatically when autoplay). */
    update(dt) {
      mixer.update(dt);
      if (pokeTimer) {
        pokeTimer = Math.max(0, pokeTimer - dt);
        if (!pokeTimer) fadeTo(moodName, 0.3);
      }
      for (const p of pupils) {
        p.position.x += gaze.x * look.x;
        p.position.y -= gaze.y * look.y;
      }
      api.draw();
      for (const p of pupils) {
        p.position.x -= gaze.x * look.x;
        p.position.y += gaze.y * look.y;
      }
      return api;
    },
    draw() {
      const r = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round((r.width || 240) * (window.devicePixelRatio || 1)));
      const h = Math.max(1, Math.round((r.height || 240) * (window.devicePixelRatio || 1)));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      const { renderer } = sharedRenderer();
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      renderer.render(scene, camera);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(renderer.domElement, 0, 0, w, h);
    },
    destroy() {
      cancelAnimationFrame(raf);
      mixer.stopAllAction();
      canvas.remove();
    },
  };
  fadeTo(mood, 0);
  let raf = 0;
  let last = performance.now();
  if (autoplay) {
    const loop = (now) => {
      api.update(Math.min(0.05, (now - last) / 1000));
      last = now;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  return api;
}
