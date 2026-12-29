/**
 * <Donut /> - React component for the rigged Donut character.
 *
 *   import { Donut } from "./Donut.jsx";
 *   const ref = useRef();
 *   <Donut state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./donut.js";

export const Donut = createCharacterComponent(character.create, "Donut");
export const DONUT_STATES = character.states;
export default Donut;
