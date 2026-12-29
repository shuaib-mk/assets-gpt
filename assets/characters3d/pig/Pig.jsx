/**
 * <Pig /> - React component for the rigged Pig character.
 *
 *   import { Pig } from "./Pig.jsx";
 *   const ref = useRef();
 *   <Pig state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./pig.js";

export const Pig = createCharacterComponent(character.create, "Pig");
export const PIG_STATES = character.states;
export default Pig;
