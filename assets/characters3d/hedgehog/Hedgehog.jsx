/**
 * <Hedgehog /> - React component for the rigged Hedgehog character.
 *
 *   import { Hedgehog } from "./Hedgehog.jsx";
 *   const ref = useRef();
 *   <Hedgehog state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./hedgehog.js";

export const Hedgehog = createCharacterComponent(character.create, "Hedgehog");
export const HEDGEHOG_STATES = character.states;
export default Hedgehog;
