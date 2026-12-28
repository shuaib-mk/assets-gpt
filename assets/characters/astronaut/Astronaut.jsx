/**
 * <Astronaut /> - React component for the rigged Astronaut character.
 *
 *   import { Astronaut } from "./Astronaut.jsx";
 *   const ref = useRef();
 *   <Astronaut state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./astronaut.js";

export const Astronaut = createCharacterComponent(character.create, "Astronaut");
export const ASTRONAUT_STATES = character.states;
export default Astronaut;
