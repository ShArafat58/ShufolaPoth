import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export type HBar = { key: string; label: ReactNode; value: number; color: string; note?: ReactNode };

/** Simple horizontal bar chart: label, bar, value. Readable on phones, no chart library needed. */
export default function HBarChart({ bars, format }: { bars: HBar[]; format: (v: number) => string }) {
  const reduce = useReducedMotion();
  const max = Math.max(1, ...bars.map((b) => b.value));
  return (
    <ul className="flex flex-col gap-3">
      {bars.map((b, i) => (
        <li key={b.key} className="grid grid-cols-[minmax(6rem,9rem)_1fr_auto] items-center gap-3">
          <span className="truncate text-sm font-semibold text-slate-800">{b.label}</span>
          <div className="h-4 rounded-full bg-slate-200/80">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: b.color }}
              initial={reduce ? false : { width: 0 }}
              whileInView={{ width: `${(b.value / max) * 100}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: i * 0.06, ease: "easeOut" }}
            />
          </div>
          <span className="whitespace-nowrap text-sm text-slate-700">
            <strong>{format(b.value)}</strong>
            {b.note && <span className="ml-1">{b.note}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
