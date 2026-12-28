// Loads an exported .glb with three.js GLTFLoader (the runtime an app uses) and renders
// clip frames, cross-fades and poke sequences through src/rig3d/glb-player.js.
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createGlbPlayer } from "../src/rig3d/glb-player.js";

const host = document.getElementById("host");
let player = null;
let clips = [];
const grab = () => player.canvas.toDataURL("image/png");

window.__v3 = {
  async load(url, look) {
    player?.destroy();
    host.innerHTML = "";
    const gltf = await new GLTFLoader().loadAsync(url);
    clips = gltf.animations;
    player = createGlbPlayer(gltf, host, { autoplay: false, look });
    return { clips: gltf.animations.map((c) => ({ name: c.name, duration: c.duration, tracks: c.tracks.length })) };
  },
  /** Single clip at weight 1, frames at the given times. */
  clipFrames(name, times) {
    const clip = clips.find((c) => c.name === name);
    return times.map((t) => {
      player.mixer.stopAllAction();
      const act = player.mixer.clipAction(clip);
      act.reset();
      act.setEffectiveWeight(1);
      act.play();
      player.mixer.setTime(t);
      player.draw();
      return grab();
    });
  },
  /** Run a script of steps through the player: {mood}|{poke}|{look:[x,y]}|{advance, capture}. */
  script(steps) {
    player.mixer.stopAllAction();
    player.setMood("idle");
    const frames = [];
    for (const s of steps) {
      if (s.mood) player.setMood(s.mood);
      if (s.poke) player.poke();
      if (s.look) player.lookAt(...s.look);
      if (s.advance !== undefined) {
        const n = Math.max(1, Math.round(s.advance * 60));
        for (let i = 0; i < n; i++) player.update(s.advance / n);
      }
      if (s.capture) frames.push({ mood: player.mood, active: player.mixer._actions.filter((x) => x.isRunning() && x.getEffectiveWeight() > 0.01).map((x) => `${x._clip.name}:${x.getEffectiveWeight().toFixed(2)}`), png: grab() });
    }
    return frames;
  },
};
window.__v3Ready = true;
