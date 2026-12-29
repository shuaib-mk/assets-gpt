/**
 * <Dragon /> - React component for the rigged Dragon character.
 *
 *   import { Dragon } from "./Dragon.jsx";
 *   const ref = useRef();
 *   <Dragon state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./dragon.js";

export const Dragon = createCharacterComponent(character.create, "Dragon");
export const DRAGON_STATES = character.states;
export default Dragon;
