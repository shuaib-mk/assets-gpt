import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

/**
 * Wrap a vanilla character factory (e.g. createSlime) as a React component.
 * The GSAP rig owns its SVG; React only owns the host element, so re-renders
 * never interrupt an animation.
 */
export function createCharacterComponent(factory, displayName) {
  const Character = forwardRef(function Character(
    {
      state = "idle",
      direction, // "left" for walk-left
      paused = false,
      lookAt, // [clientX, clientY] or null
      trackPointer = true,
      draggable = true,
      interactive = true,
      reducedMotion,
      size = 240,
      onStateChange,
      onPoke,
      className,
      style,
      ...rest
    },
    ref,
  ) {
    const host = useRef(null);
    const api = useRef(null);
    const handlers = useRef({ onStateChange, onPoke });
    handlers.current = { onStateChange, onPoke };

    useEffect(() => {
      const a = factory(host.current, { state, trackPointer, draggable, interactive, reducedMotion, autoplay: !paused });
      api.current = a;
      const offs = [
        a.on("statechange", (e) => handlers.current.onStateChange?.(e)),
        a.on("poke", (e) => handlers.current.onPoke?.(e)),
      ];
      return () => {
        offs.forEach((off) => off());
        a.destroy();
        api.current = null;
      };
      // Options that change the rig's wiring remount it; state/paused/lookAt are live props.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [trackPointer, draggable, interactive, reducedMotion]);

    useEffect(() => {
      const a = api.current;
      if (a && (a.state !== state || a.direction !== (direction || "right"))) a.setState(state, { direction });
    }, [state, direction]);

    useEffect(() => {
      paused ? api.current?.pause() : api.current?.play();
    }, [paused]);

    useEffect(() => {
      if (lookAt === undefined) return;
      lookAt ? api.current?.lookAt(lookAt[0], lookAt[1]) : api.current?.lookAt(null);
    }, [lookAt?.[0], lookAt?.[1], lookAt === null]); // eslint-disable-line react-hooks/exhaustive-deps

    useImperativeHandle(
      ref,
      () => ({
        setState: (name, opts) => api.current?.setState(name, opts),
        lookAt: (x, y) => api.current?.lookAt(x, y),
        play: () => api.current?.play(),
        pause: () => api.current?.pause(),
        scrub: (p) => api.current?.scrub(p),
        poke: () => api.current?.poke(),
        get state() {
          return api.current?.state;
        },
        get api() {
          return api.current;
        },
      }),
      [],
    );

    return <div ref={host} className={className} style={{ width: size, height: size, ...style }} {...rest} />;
  });
  Character.displayName = displayName;
  return Character;
}
