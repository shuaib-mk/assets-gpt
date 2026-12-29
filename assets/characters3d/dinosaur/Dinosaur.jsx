/**
 * <Dinosaur /> - React component for the rigged Dinosaur character.
 *
 *   import { Dinosaur } from "./Dinosaur.jsx";
 *   const ref = useRef();
 *   <Dinosaur state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./dinosaur.js";

export const Dinosaur = createCharacterComponent(character.create, "Dinosaur");
export const DINOSAUR_STATES = character.states;
export default Dinosaur;
