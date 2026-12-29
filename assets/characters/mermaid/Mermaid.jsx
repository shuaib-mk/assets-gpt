/**
 * <Mermaid /> - React component for the rigged Mermaid character.
 *
 *   import { Mermaid } from "./Mermaid.jsx";
 *   const ref = useRef();
 *   <Mermaid state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./mermaid.js";

export const Mermaid = createCharacterComponent(character.create, "Mermaid");
export const MERMAID_STATES = character.states;
export default Mermaid;
