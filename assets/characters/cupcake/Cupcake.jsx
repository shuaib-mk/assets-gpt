/**
 * <Cupcake /> - React component for the rigged Cupcake character.
 *
 *   import { Cupcake } from "./Cupcake.jsx";
 *   const ref = useRef();
 *   <Cupcake state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./cupcake.js";

export const Cupcake = createCharacterComponent(character.create, "Cupcake");
export const CUPCAKE_STATES = character.states;
export default Cupcake;
