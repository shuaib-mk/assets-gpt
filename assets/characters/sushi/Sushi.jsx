/**
 * <Sushi /> - React component for the rigged Sushi character.
 *
 *   import { Sushi } from "./Sushi.jsx";
 *   const ref = useRef();
 *   <Sushi state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./sushi.js";

export const Sushi = createCharacterComponent(character.create, "Sushi");
export const SUSHI_STATES = character.states;
export default Sushi;
