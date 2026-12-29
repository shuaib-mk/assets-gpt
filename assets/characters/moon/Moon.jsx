/**
 * <Moon /> - React component for the rigged Moon character.
 *
 *   import { Moon } from "./Moon.jsx";
 *   const ref = useRef();
 *   <Moon state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./moon.js";

export const Moon = createCharacterComponent(character.create, "Moon");
export const MOON_STATES = character.states;
export default Moon;
