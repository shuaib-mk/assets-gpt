/**
 * <Tree /> - React component for the rigged Tree character.
 *
 *   import { Tree } from "./Tree.jsx";
 *   const ref = useRef();
 *   <Tree state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./tree.js";

export const Tree = createCharacterComponent(character.create, "Tree");
export const TREE_STATES = character.states;
export default Tree;
