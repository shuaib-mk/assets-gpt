/**
 * <Frog /> - React component for the rigged Frog character.
 *
 *   import { Frog } from "./Frog.jsx";
 *   const ref = useRef();
 *   <Frog state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./frog.js";

export const Frog = createCharacterComponent(character.create, "Frog");
export const FROG_STATES = character.states;
export default Frog;
