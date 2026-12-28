/**
 * <Snowman /> - React component for the rigged Snowman character.
 *
 *   import { Snowman } from "./Snowman.jsx";
 *   const ref = useRef();
 *   <Snowman state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./snowman.js";

export const Snowman = createCharacterComponent(character.create, "Snowman");
export const SNOWMAN_STATES = character.states;
export default Snowman;
