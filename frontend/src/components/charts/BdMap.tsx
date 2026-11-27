import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { BD_PATH, BD_VIEW } from "./bdOutline";

export type MapPoint = { id: number; lat: number; lng: number; label: string; detail: string; size: number; risk: "low" | "mid" | "high" | "unknown" };

const COLOR = { low: "#16A34A", mid: "#CA8A04", high: "#DC2626", unknown: "#64748B" };
const { lng0: LNG0, lng1: LNG1, lat0: LAT0, lat1: LAT1 } = BD_VIEW;

/** Bangladesh outline with district centres; active districts are bubbles sized by farmers, coloured by risk. */
export default function BdMap({ background, points, legend }: { background: [number, number][]; points: MapPoint[]; legend: Record<"low" | "mid" | "high", string> }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<MapPoint | null>(null);
  const W = BD_VIEW.width;
  const H = BD_VIEW.height;
  const x = (lng: number) => ((lng - LNG0) / (LNG1 - LNG0)) * W;
  const y = (lat: number) => ((LAT1 - lat) / (LAT1 - LAT0)) * H;
  const maxSize = Math.max(1, ...points.map((p) => p.size));

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-full max-w-[420px]">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={points.map((p) => `${p.label}: ${p.detail}`).join("; ")}>
          <defs>
            <linearGradient id="bd-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#E8F5EC" />
              <stop offset="100%" stopColor="#C9E7D3" />
            </linearGradient>
            <filter id="bd-shadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#0F2E1D" floodOpacity="0.25" />
            </filter>
          </defs>
          <motion.path
            d={BD_PATH}
            fill="url(#bd-fill)"
            stroke="#1F5F3B"
            strokeWidth="1.6"
            strokeLinejoin="round"
            filter="url(#bd-shadow)"
            initial={reduce ? false : { pathLength: 0, fillOpacity: 0 }}
            animate={{ pathLength: 1, fillOpacity: 1 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
          />
          {background.map(([lat, lng], i) => (
            <circle key={i} cx={x(lng)} cy={y(lat)} r="2.2" fill="#1F5F3B" opacity="0.35" />
          ))}
          {points.map((p, i) => {
            const r = 9 + (p.size / maxSize) * 16;
            return (
              <g key={p.id} onMouseEnter={() => setActive(p)} onMouseLeave={() => setActive(null)} onClick={() => setActive(p)} className="cursor-pointer">
                {p.risk === "high" && !reduce && (
                  <motion.circle cx={x(p.lng)} cy={y(p.lat)} r={r} fill={COLOR.high} initial={{ opacity: 0.5, scale: 1 }} animate={{ opacity: 0, scale: 1.8 }} transition={{ duration: 1.8, repeat: Infinity }} style={{ transformBox: "fill-box", transformOrigin: "center" }} />
                )}
                <motion.circle
                  cx={x(p.lng)}
                  cy={y(p.lat)}
                  r={r}
                  fill={COLOR[p.risk]}
                  fillOpacity="0.85"
                  stroke="white"
                  strokeWidth="2"
                  initial={reduce ? false : { r: 0 }}
                  animate={{ r }}
                  transition={{ delay: i * 0.05, type: "spring", bounce: 0.4 }}
                />
              </g>
            );
          })}
        </svg>
        {active && (
          <div className="pointer-events-none absolute left-1/2 top-2 w-[90%] -translate-x-1/2 rounded-xl bg-white/95 p-3 text-center text-sm shadow-lg">
            <p className="font-bold text-leaf-900">{active.label}</p>
            <p className="text-slate-700">{active.detail}</p>
          </div>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-3 text-xs font-semibold text-slate-700">
        {(["high", "mid", "low"] as const).map((k) => (
          <span key={k} className="flex items-center gap-1"><span className="h-3 w-3 rounded-full" style={{ backgroundColor: COLOR[k] }} /> {legend[k]}</span>
        ))}
      </div>
    </div>
  );
}
