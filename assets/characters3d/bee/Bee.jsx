/**
 * <Bee /> - React component for the rigged Bee character.
 *
 *   import { Bee } from "./Bee.jsx";
 *   const ref = useRef();
 *   <Bee state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./bee.js";

export const Bee = createCharacterComponent(character.create, "Bee");
export const BEE_STATES = character.states;
export default Bee;
