/**
 * <Crab /> - React component for the rigged Crab character.
 *
 *   import { Crab } from "./Crab.jsx";
 *   const ref = useRef();
 *   <Crab state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./crab.js";

export const Crab = createCharacterComponent(character.create, "Crab");
export const CRAB_STATES = character.states;
export default Crab;
