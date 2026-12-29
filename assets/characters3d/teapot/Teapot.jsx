/**
 * <Teapot /> - React component for the rigged Teapot character.
 *
 *   import { Teapot } from "./Teapot.jsx";
 *   const ref = useRef();
 *   <Teapot state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./teapot.js";

export const Teapot = createCharacterComponent(character.create, "Teapot");
export const TEAPOT_STATES = character.states;
export default Teapot;
