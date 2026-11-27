import { motion } from "motion/react";
import type { ReactNode } from "react";

type ChoiceTileProps = {
  selected: boolean;
  onSelect: () => void;
  icon?: ReactNode;
  label: string;
  hint?: string;
};

/** Big tap-friendly option with an icon. Works like a radio button. */
export default function ChoiceTile({ selected, onSelect, icon, label, hint }: ChoiceTileProps) {
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      whileTap={{ scale: 0.95 }}
      whileHover={{ y: -2 }}
      className={`relative flex min-h-[88px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-3 text-center transition-colors ${
        selected ? "border-leaf-700 bg-white text-leaf-900 shadow-glass" : "border-white/60 bg-white/55 text-slate-800 hover:bg-white/80"
      }`}
    >
      {selected && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-leaf-700 text-xs text-white"
          aria-hidden="true"
        >
          ✓
        </motion.span>
      )}
      {icon && <span className="text-3xl" aria-hidden="true">{icon}</span>}
      <span className="font-bold">{label}</span>
      {hint && <span className="text-xs text-slate-600">{hint}</span>}
    </motion.button>
  );
}