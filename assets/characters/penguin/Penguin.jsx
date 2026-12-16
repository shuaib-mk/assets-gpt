/**
 * <Penguin /> - React component for the rigged Penguin character.
 *
 *   import { Penguin } from "./Penguin.jsx";
 *   const ref = useRef();
 *   <Penguin state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./penguin.js";

export const Penguin = createCharacterComponent(character.create, "Penguin");
export const PENGUIN_STATES = character.states;
export default Penguin;
