/**
 * <Octopus /> - React component for the rigged Octopus character.
 *
 *   import { Octopus } from "./Octopus.jsx";
 *   const ref = useRef();
 *   <Octopus state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./octopus.js";

export const Octopus = createCharacterComponent(character.create, "Octopus");
export const OCTOPUS_STATES = character.states;
export default Octopus;
