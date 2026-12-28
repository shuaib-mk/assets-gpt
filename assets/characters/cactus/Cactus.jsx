/**
 * <Cactus /> - React component for the rigged Cactus character.
 *
 *   import { Cactus } from "./Cactus.jsx";
 *   const ref = useRef();
 *   <Cactus state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./cactus.js";

export const Cactus = createCharacterComponent(character.create, "Cactus");
export const CACTUS_STATES = character.states;
export default Cactus;
