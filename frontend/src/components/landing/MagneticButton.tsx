import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useState, type MouseEvent, type ReactNode } from "react";

type Ripple = { id: number; x: number; y: number };

type MagneticButtonProps = {
  children: ReactNode;
  onActivate: () => void;
  className?: string;
  ariaLabel?: string;
};

/**
 * Card-like button: tilts toward the pointer, a light shine sweeps across on hover,
 * and a ripple spreads from the click point before it calls onActivate.
 */
export default function MagneticButton({ children, onActivate, className = "", ariaLabel }: MagneticButtonProps) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [8, -8]), { stiffness: 200, damping: 18 });
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-10, 10]), { stiffness: 200, damping: 18 });
  const [ripples, setRipples] = useState<Ripple[]>([]);

  function onMove(event: MouseEvent<HTMLButtonElement>) {
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function onLeave() {
    px.set(0);
    py.set(0);
  }

  function onClick(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const ripple = { id: Date.now(), x: event.clientX - rect.left, y: event.clientY - rect.top };
    setRipples((current) => [...current, ripple]);
    window.setTimeout(onActivate, reduce ? 0 : 380);
  }

  return (
    <motion.button
      type="button"
      aria-label={ariaLabel}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={onClick}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      whileHover={reduce ? undefined : { scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={`group relative overflow-hidden ${className}`}
    >
      {/* shine sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100"
      />
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full bg-white/50"
          style={{ left: r.x, top: r.y, width: 20, height: 20, marginLeft: -10, marginTop: -10 }}
          initial={{ scale: 0, opacity: 0.7 }}
          animate={{ scale: 40, opacity: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          onAnimationComplete={() => setRipples((current) => current.filter((x) => x.id !== r.id))}
        />
      ))}
      <span className="relative">{children}</span>
    </motion.button>
  );
}