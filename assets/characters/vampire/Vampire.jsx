/**
 * <Vampire /> - React component for the rigged Vampire character.
 *
 *   import { Vampire } from "./Vampire.jsx";
 *   const ref = useRef();
 *   <Vampire state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./vampire.js";

export const Vampire = createCharacterComponent(character.create, "Vampire");
export const VAMPIRE_STATES = character.states;
export default Vampire;
