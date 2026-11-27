import { motion, useReducedMotion } from "motion/react";
import type { Risk } from "../../types";

const RISK_COLOR: Record<Risk, string> = { low: "#16A34A", mid: "#CA8A04", high: "#DC2626", unknown: "#64748B" };

type CrowdGaugeProps = {
  /** planned / demand (1 = exactly demand). Clamped to 0..2 for the needle. */
  ratio: number | null;
  risk: Risk;
  label: string;
};

/** Half-circle meter: green - yellow - red, with an animated needle. Greyed out when data is too little. */
export default function CrowdGauge({ ratio, risk, label }: CrowdGaugeProps) {
  const reduce = useReducedMotion();
  const unknown = risk === "unknown";
  const value = ratio ?? (risk === "high" ? 1.5 : risk === "mid" ? 1 : 0.5);
  const angle = Math.min(2, Math.max(0, value)) * 90 - 90;

  return (
    <figure className="flex flex-col items-center" aria-label={label}>
      <svg viewBox="0 0 200 120" className="w-full max-w-[260px]" role="img" aria-hidden="true">
        <g opacity={unknown ? 0.25 : 1}>
          <path d="M20 100 A80 80 0 0 1 73 25" stroke="#16A34A" strokeWidth="18" fill="none" strokeLinecap="round" />
          <path d="M73 25 A80 80 0 0 1 127 25" stroke="#CA8A04" strokeWidth="18" fill="none" />
          <path d="M127 25 A80 80 0 0 1 180 100" stroke="#DC2626" strokeWidth="18" fill="none" strokeLinecap="round" />
        </g>
        {unknown ? (
          <text x="100" y="80" textAnchor="middle" fontSize="40" fill="#64748B">?</text>
        ) : (
          <>
            <motion.g
              style={{ transformBox: "view-box", transformOrigin: "100px 100px" }}
              initial={{ rotate: reduce ? angle : -90 }}
              animate={{ rotate: angle }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <line x1="100" y1="100" x2="100" y2="32" stroke="#0F2E1D" strokeWidth="6" strokeLinecap="round" />
            </motion.g>
            <circle cx="100" cy="100" r="10" fill="#0F2E1D" />
            <circle cx="100" cy="100" r="4" fill={RISK_COLOR[risk]} />
          </>
        )}
      </svg>
      <figcaption
        className="mt-1 rounded-full px-4 py-1.5 text-base font-bold text-white"
        style={{ backgroundColor: RISK_COLOR[risk] }}
      >
        {label}
      </figcaption>
    </figure>
  );
}
