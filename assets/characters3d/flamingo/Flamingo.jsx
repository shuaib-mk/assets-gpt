/**
 * <Flamingo /> - React component for the rigged Flamingo character.
 *
 *   import { Flamingo } from "./Flamingo.jsx";
 *   const ref = useRef();
 *   <Flamingo state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./flamingo.js";

export const Flamingo = createCharacterComponent(character.create, "Flamingo");
export const FLAMINGO_STATES = character.states;
export default Flamingo;
