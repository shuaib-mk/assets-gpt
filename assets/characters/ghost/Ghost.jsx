/**
 * <Ghost /> - React component for the rigged Ghost character.
 *
 *   import { Ghost } from "./Ghost.jsx";
 *   const ref = useRef();
 *   <Ghost state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./ghost.js";

export const Ghost = createCharacterComponent(character.create, "Ghost");
export const GHOST_STATES = character.states;
export default Ghost;
