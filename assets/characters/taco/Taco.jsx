/**
 * <Taco /> - React component for the rigged Taco character.
 *
 *   import { Taco } from "./Taco.jsx";
 *   const ref = useRef();
 *   <Taco state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./taco.js";

export const Taco = createCharacterComponent(character.create, "Taco");
export const TACO_STATES = character.states;
export default Taco;
