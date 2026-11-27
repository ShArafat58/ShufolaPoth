import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** A number that eases to `to` (starting at `from` the first time, then from wherever it is).
 *  Used for SVG needles: rotate(angle cx cy) keeps the pivot exact. */
export function useAnimatedNumber(to: number, from: number, duration = 1.4) {
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : from);
  const current = useRef(reduce ? to : from);
  useEffect(() => {
    if (reduce) {
      current.current = to;
      setValue(to);
      return;
    }
    const controls = animate(current.current, to, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        current.current = v;
        setValue(v);
      },
    });
    return () => controls.stop();
  }, [to, duration, reduce]);
  return value;
}
