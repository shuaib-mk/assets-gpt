/**
 * <Lighthouse /> - React component for the rigged Lighthouse character.
 *
 *   import { Lighthouse } from "./Lighthouse.jsx";
 *   const ref = useRef();
 *   <Lighthouse state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./lighthouse.js";

export const Lighthouse = createCharacterComponent(character.create, "Lighthouse");
export const LIGHTHOUSE_STATES = character.states;
export default Lighthouse;
