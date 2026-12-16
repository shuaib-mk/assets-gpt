import { StrictMode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

/** Shared React demo: one controlled instance plus two independent ones. */
export function renderReactPreview(Component, descriptor) {
  const { title, states } = descriptor;
  document.title = `${title} · React component`;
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
            &lt;{Component.displayName} /&gt; <span>React</span>
          </h1>
          <p>
            Same GSAP rig, driven by props. Three instances share the page; each tracks the cursor on its own.{" "}
            <a href="./preview.html">Back to preview</a>
          </p>
        </header>
        <section className="pv-stage" style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
          <Component
            ref={ref}
            data-testid="react-character"
            state={state}
            paused={paused}
            size={220}
            onStateChange={(e) => say(`onStateChange: ${e.previous} → ${e.state}`)}
            onPoke={() => say("onPoke")}
          />
          <Component state="sleep" size={140} />
          <Component state="wave" size={140} />
        </section>
        <section className="pv-controls">
          <div className="pv-states">
            {states.map((s) => (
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
}
