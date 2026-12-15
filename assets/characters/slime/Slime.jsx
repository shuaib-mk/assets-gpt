/**
 * <Slime /> - React component for the rigged Slime character.
 *
 *   import { Slime } from "./Slime.jsx";
 *   const ref = useRef();
 *   <Slime state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import { createSlime, SLIME_STATES } from "./slime.js";

export const Slime = createCharacterComponent(createSlime, "Slime");
export { SLIME_STATES };
export default Slime;
