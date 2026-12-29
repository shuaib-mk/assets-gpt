/**
 * <Pizza /> - React component for the rigged Pizza character.
 *
 *   import { Pizza } from "./Pizza.jsx";
 *   const ref = useRef();
 *   <Pizza state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./pizza.js";

export const Pizza = createCharacterComponent(character.create, "Pizza");
export const PIZZA_STATES = character.states;
export default Pizza;
