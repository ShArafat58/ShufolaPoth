import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { formatNumber } from "../../utils/banglaDigits";

type CountUpProps = { to: number; prefix?: string; suffix?: string; duration?: number; className?: string };

/** Counts from 0 to `to` when it scrolls into view. Shows Bangla digits in Bangla mode. */
export default function CountUp({ to, prefix = "", suffix = "", duration = 1.8, className = "" }: CountUpProps) {
  const { i18n } = useTranslation();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -40px 0px" });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : 0);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, to, { duration, ease: "easeOut", onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [inView, reduce, to, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatNumber(value, i18n.language)}
      {suffix}
    </span>
  );
}
