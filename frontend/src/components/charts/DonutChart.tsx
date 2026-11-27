import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";

export type DonutSlice = { key: string; label: string; value: number; color: string };

/** Accessible SVG donut with a legend. Hover or focus a slice to see its share. */
export default function DonutChart({ slices, centerLabel, format }: { slices: DonutSlice[]; centerLabel: string; format: (v: number) => string }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<string | null>(null);
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const r = 60;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const shown = slices.find((s) => s.key === active);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
      <svg viewBox="0 0 160 160" className="h-44 w-44 shrink-0" role="img" aria-label={slices.map((s) => `${s.label} ${Math.round((s.value / total) * 100)}%`).join(", ")}>
        <circle cx="80" cy="80" r={r} fill="none" stroke="#E2E8F0" strokeWidth="22" />
        <g transform="rotate(-90 80 80)">
        {slices.map((s, i) => {
          const len = (s.value / total) * c;
          const dash = `${len} ${c - len}`;
          const el = (
            <motion.circle
              key={s.key}
              cx="80"
              cy="80"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={active === s.key ? 28 : 22}
              strokeDashoffset={-offset}
              initial={reduce ? false : { strokeDasharray: `0 ${c}` }}
              animate={{ strokeDasharray: dash }}
              transition={{ duration: 0.9, delay: i * 0.08, ease: "easeOut" }}
              onMouseEnter={() => setActive(s.key)}
              onMouseLeave={() => setActive(null)}
              className="cursor-pointer transition-[stroke-width]"
            />
          );
          offset += len;
          return el;
        })}
        </g>
        <g>
          <text x="80" y="76" textAnchor="middle" fontSize="22" fontWeight="700" fill="#0F2E1D">
            {shown ? `${Math.round((shown.value / total) * 100)}%` : format(total)}
          </text>
          <text x="80" y="96" textAnchor="middle" fontSize="11" fill="#475569">
            {shown ? shown.label : centerLabel}
          </text>
        </g>
      </svg>
      <ul className="grid w-full grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {slices.map((s) => (
          <li key={s.key}>
            <button
              type="button"
              onMouseEnter={() => setActive(s.key)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(s.key)}
              onBlur={() => setActive(null)}
              className="flex w-full items-center gap-2 rounded-lg px-1 py-0.5 text-left hover:bg-white/60"
            >
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="truncate font-semibold text-slate-800">{s.label}</span>
              <span className="ml-auto text-slate-600">{format(s.value)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
