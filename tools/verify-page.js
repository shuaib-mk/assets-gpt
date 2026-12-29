// Renders exported Lottie files in two independent players for pixel comparison.
import lottie from "lottie-web";
import { DotLottie } from "@lottiefiles/dotlottie-web";

const host = document.getElementById("host");
const canvas = document.getElementById("cv");
let anim = null;
let dot = null;

window.__verify = {
  async loadLottieWeb(url) {
    anim?.destroy();
    host.innerHTML = "";
    anim = lottie.loadAnimation({ container: host, renderer: "svg", loop: false, autoplay: false, path: url });
    await new Promise((res, rej) => {
      anim.addEventListener("DOMLoaded", res);
      anim.addEventListener("data_failed", () => rej(new Error("lottie-web failed to load " + url)));
    });
    return { frames: anim.totalFrames, fr: anim.frameRate };
  },
  frameLottieWeb(f) {
    anim.goToAndStop(f, true);
  },
  async loadDot(url) {
    dot?.destroy();
    dot = new DotLottie({ canvas, src: url, autoplay: false, loop: false, renderConfig: { devicePixelRatio: 1 } });
    await new Promise((res, rej) => {
      dot.addEventListener("load", res);
      dot.addEventListener("loadError", (e) => rej(new Error("dotlottie failed: " + (e.error?.message || url))));
    });
    return { frames: dot.totalFrames };
  },
  dotIds() {
    return (dot.manifest?.animations || []).map((a) => a.id);
  },
  async dotUse(id) {
    await new Promise((res) => {
      const done = () => { dot.removeEventListener("load", done); res(); };
      dot.addEventListener("load", done);
      dot.loadAnimation(id);
      setTimeout(res, 1500);
    });
    return dot.totalFrames;
  },
  dotFrames() {
    return dot.totalFrames;
  },
  async frameDot(f) {
    dot.setFrame(f);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  },
};
window.__verifyReady = true;
