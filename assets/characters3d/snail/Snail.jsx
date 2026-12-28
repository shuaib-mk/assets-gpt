/**
 * <Snail /> - React component for the rigged Snail character.
 *
 *   import { Snail } from "./Snail.jsx";
 *   const ref = useRef();
 *   <Snail state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./snail.js";

export const Snail = createCharacterComponent(character.create, "Snail");
export const SNAIL_STATES = character.states;
export default Snail;
