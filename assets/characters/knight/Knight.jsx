/**
 * <Knight /> - React component for the rigged Knight character.
 *
 *   import { Knight } from "./Knight.jsx";
 *   const ref = useRef();
 *   <Knight state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./knight.js";

export const Knight = createCharacterComponent(character.create, "Knight");
export const KNIGHT_STATES = character.states;
export default Knight;
