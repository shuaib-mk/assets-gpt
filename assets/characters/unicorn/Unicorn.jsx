/**
 * <Unicorn /> - React component for the rigged Unicorn character.
 *
 *   import { Unicorn } from "./Unicorn.jsx";
 *   const ref = useRef();
 *   <Unicorn state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./unicorn.js";

export const Unicorn = createCharacterComponent(character.create, "Unicorn");
export const UNICORN_STATES = character.states;
export default Unicorn;
