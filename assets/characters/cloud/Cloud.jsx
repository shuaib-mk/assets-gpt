/**
 * <Cloud /> - React component for the rigged Cloud character.
 *
 *   import { Cloud } from "./Cloud.jsx";
 *   const ref = useRef();
 *   <Cloud state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./cloud.js";

export const Cloud = createCharacterComponent(character.create, "Cloud");
export const CLOUD_STATES = character.states;
export default Cloud;
