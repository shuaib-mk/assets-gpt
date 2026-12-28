/**
 * <Whale /> - React component for the rigged Whale character.
 *
 *   import { Whale } from "./Whale.jsx";
 *   const ref = useRef();
 *   <Whale state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./whale.js";

export const Whale = createCharacterComponent(character.create, "Whale");
export const WHALE_STATES = character.states;
export default Whale;
