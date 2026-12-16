/**
 * <Wizard /> - React component for the rigged Wizard character.
 *
 *   import { Wizard } from "./Wizard.jsx";
 *   const ref = useRef();
 *   <Wizard state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./wizard.js";

export const Wizard = createCharacterComponent(character.create, "Wizard");
export const WIZARD_STATES = character.states;
export default Wizard;
