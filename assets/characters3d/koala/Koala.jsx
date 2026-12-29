/**
 * <Koala /> - React component for the rigged Koala character.
 *
 *   import { Koala } from "./Koala.jsx";
 *   const ref = useRef();
 *   <Koala state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./koala.js";

export const Koala = createCharacterComponent(character.create, "Koala");
export const KOALA_STATES = character.states;
export default Koala;
