import { animate, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/** A number that eases from `from` to `to`. Used for SVG needles: rotate(angle cx cy) keeps the pivot exact. */
export function useAnimatedNumber(to: number, from: number, duration = 1.4) {
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : from);
  useEffect(() => {
    if (reduce) {
      setValue(to);
      return;
    }
    const controls = animate(from, to, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: setValue });
    return () => controls.stop();
  }, [to, from, duration, reduce]);
  return value;
}
