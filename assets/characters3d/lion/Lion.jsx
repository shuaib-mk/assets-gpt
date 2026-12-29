/**
 * <Lion /> - React component for the rigged Lion character.
 *
 *   import { Lion } from "./Lion.jsx";
 *   const ref = useRef();
 *   <Lion state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./lion.js";

export const Lion = createCharacterComponent(character.create, "Lion");
export const LION_STATES = character.states;
export default Lion;
