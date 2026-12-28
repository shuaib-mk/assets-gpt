/**
 * <Bear /> - React component for the rigged Bear character.
 *
 *   import { Bear } from "./Bear.jsx";
 *   const ref = useRef();
 *   <Bear state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./bear.js";

export const Bear = createCharacterComponent(character.create, "Bear");
export const BEAR_STATES = character.states;
export default Bear;
