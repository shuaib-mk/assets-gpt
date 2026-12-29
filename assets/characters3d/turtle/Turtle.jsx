/**
 * <Turtle /> - React component for the rigged Turtle character.
 *
 *   import { Turtle } from "./Turtle.jsx";
 *   const ref = useRef();
 *   <Turtle state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./turtle.js";

export const Turtle = createCharacterComponent(character.create, "Turtle");
export const TURTLE_STATES = character.states;
export default Turtle;
