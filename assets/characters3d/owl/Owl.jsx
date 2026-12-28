/**
 * <Owl /> - React component for the rigged Owl character.
 *
 *   import { Owl } from "./Owl.jsx";
 *   const ref = useRef();
 *   <Owl state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./owl.js";

export const Owl = createCharacterComponent(character.create, "Owl");
export const OWL_STATES = character.states;
export default Owl;
