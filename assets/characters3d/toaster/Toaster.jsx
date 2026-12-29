/**
 * <Toaster /> - React component for the rigged Toaster character.
 *
 *   import { Toaster } from "./Toaster.jsx";
 *   const ref = useRef();
 *   <Toaster state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./toaster.js";

export const Toaster = createCharacterComponent(character.create, "Toaster");
export const TOASTER_STATES = character.states;
export default Toaster;
