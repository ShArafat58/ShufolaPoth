import { motion, useScroll, useSpring } from "motion/react";

/** Thin gold bar at the top that grows as the page scrolls. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-40 h-1 origin-left bg-gradient-to-r from-gold-500 via-gold-300 to-leaf-300"
    />
  );
}