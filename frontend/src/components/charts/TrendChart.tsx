import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";

/** Area line for a short daily series. Hover or tap a point to read it. */
export default function TrendChart({ points, format, labelOf }: { points: { x: string; y: number }[]; format: (v: number) => string; labelOf: (x: string) => string }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const W = 600;
  const H = 180;
  const pad = 24;
  const max = Math.max(1, ...points.map((p) => p.y));
  const xs = (i: number) => pad + (i * (W - pad * 2)) / Math.max(1, points.length - 1);
  const ys = (v: number) => H - pad - (v / max) * (H - pad * 2);
  const line = points.map((p, i) => `${i ? "L" : "M"}${xs(i)},${ys(p.y)}`).join(" ");
  const area = `${line} L${xs(points.length - 1)},${H - pad} L${xs(0)},${H - pad} Z`;
  const shown = active ?? points.length - 1;

  return (
    <div>
      <p className="mb-1 text-sm text-slate-700" aria-live="polite">
        <strong className="text-lg text-leaf-900">{format(points[shown]?.y ?? 0)}</strong> · {points[shown] ? labelOf(points[shown].x) : ""}
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={points.map((p) => `${labelOf(p.x)} ${p.y}`).join(", ")}>
        <defs>
          <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#1F5F3B" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#1F5F3B" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1={pad} x2={W - pad} y1={ys(max * f)} y2={ys(max * f)} stroke="#CBD5E1" strokeDasharray="4 6" />
        ))}
        <motion.path d={area} fill="url(#trend-fill)" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} />
        <motion.path d={line} fill="none" stroke="#1F5F3B" strokeWidth="3" strokeLinejoin="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />
        {points.map((p, i) => (
          <g key={p.x} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} onClick={() => setActive(i)} className="cursor-pointer">
            <rect x={xs(i) - (W - pad * 2) / points.length / 2} y={0} width={(W - pad * 2) / points.length} height={H} fill="transparent" />
            <circle cx={xs(i)} cy={ys(p.y)} r={shown === i ? 6 : 3.5} fill={shown === i ? "#D4A017" : "#1F5F3B"} />
          </g>
        ))}
        <text x={pad} y={H - 4} fontSize="12" fill="#64748B">{points[0] ? labelOf(points[0].x) : ""}</text>
        <text x={W - pad} y={H - 4} fontSize="12" fill="#64748B" textAnchor="end">{points.length ? labelOf(points[points.length - 1].x) : ""}</text>
      </svg>
    </div>
  );
}
