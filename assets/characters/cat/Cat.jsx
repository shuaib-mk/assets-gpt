/**
 * <Cat /> - React component for the rigged Cat character.
 *
 *   import { Cat } from "./Cat.jsx";
 *   const ref = useRef();
 *   <Cat state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./cat.js";

export const Cat = createCharacterComponent(character.create, "Cat");
export const CAT_STATES = character.states;
export default Cat;
