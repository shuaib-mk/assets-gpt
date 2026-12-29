/**
 * <Lightbulb /> - React component for the rigged Lightbulb character.
 *
 *   import { Lightbulb } from "./Lightbulb.jsx";
 *   const ref = useRef();
 *   <Lightbulb state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./lightbulb.js";

export const Lightbulb = createCharacterComponent(character.create, "Lightbulb");
export const LIGHTBULB_STATES = character.states;
export default Lightbulb;
