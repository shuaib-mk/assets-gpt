import { StrictMode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Slime, SLIME_STATES } from "./Slime.jsx";

function App() {
  const [state, setState] = useState("idle");
  const [paused, setPaused] = useState(false);
  const [log, setLog] = useState([]);
  const ref = useRef(null);
  const say = (m) => setLog((l) => [m, ...l].slice(0, 5));
  return (
    <main className="pv">
      <header className="pv-head">
        <h1>
          &lt;Slime /&gt; <span>React</span>
        </h1>
        <p>Same GSAP rig, driven by props. Three slimes share the page; each tracks the cursor on its own.</p>
      </header>
      <section className="pv-stage" style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
        <Slime
          ref={ref}
          data-testid="react-slime"
          state={state}
          paused={paused}
          size={220}
          onStateChange={(e) => say(`onStateChange: ${e.previous} → ${e.state}`)}
          onPoke={() => say("onPoke")}
        />
        <Slime state="sleep" size={140} />
        <Slime state="wave" size={140} />
      </section>
      <section className="pv-controls">
        <div className="pv-states">
          {SLIME_STATES.map((s) => (
            <button key={s} type="button" aria-pressed={state === s} onClick={() => setState(s)}>
              {s}
            </button>
          ))}
        </div>
        <div className="pv-row">
          <button type="button" onClick={() => setPaused((p) => !p)}>{paused ? "play" : "pause"}</button>
          <button type="button" onClick={() => ref.current.poke()}>ref.poke()</button>
        </div>
        <pre className="pv-log">{log.join("\n")}</pre>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
