/**
 * <Ninja /> - React component for the rigged Ninja character.
 *
 *   import { Ninja } from "./Ninja.jsx";
 *   const ref = useRef();
 *   <Ninja state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./ninja.js";

export const Ninja = createCharacterComponent(character.create, "Ninja");
export const NINJA_STATES = character.states;
export default Ninja;
