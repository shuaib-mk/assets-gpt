/**
 * <Rocket /> - React component for the rigged Rocket character.
 *
 *   import { Rocket } from "./Rocket.jsx";
 *   const ref = useRef();
 *   <Rocket state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./rocket.js";

export const Rocket = createCharacterComponent(character.create, "Rocket");
export const ROCKET_STATES = character.states;
export default Rocket;
