/**
 * <Alien /> - React component for the rigged Alien character.
 *
 *   import { Alien } from "./Alien.jsx";
 *   const ref = useRef();
 *   <Alien state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./alien.js";

export const Alien = createCharacterComponent(character.create, "Alien");
export const ALIEN_STATES = character.states;
export default Alien;
