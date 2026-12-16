/**
 * <Mushroom /> - React component for the rigged Mushroom character.
 *
 *   import { Mushroom } from "./Mushroom.jsx";
 *   const ref = useRef();
 *   <Mushroom state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./mushroom.js";

export const Mushroom = createCharacterComponent(character.create, "Mushroom");
export const MUSHROOM_STATES = character.states;
export default Mushroom;
