/**
 * <Duck /> - React component for the rigged Duck character.
 *
 *   import { Duck } from "./Duck.jsx";
 *   const ref = useRef();
 *   <Duck state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./duck.js";

export const Duck = createCharacterComponent(character.create, "Duck");
export const DUCK_STATES = character.states;
export default Duck;
