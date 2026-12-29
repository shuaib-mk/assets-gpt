/**
 * <Sheep /> - React component for the rigged Sheep character.
 *
 *   import { Sheep } from "./Sheep.jsx";
 *   const ref = useRef();
 *   <Sheep state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./sheep.js";

export const Sheep = createCharacterComponent(character.create, "Sheep");
export const SHEEP_STATES = character.states;
export default Sheep;
