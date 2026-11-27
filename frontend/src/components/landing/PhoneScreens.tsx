import { motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { localDigits } from "../../utils/banglaDigits";
import CropIcon from "../ui/CropIcon";
import { useAnimatedNumber } from "../../hooks/useAnimatedNumber";

/** Needle for the phone mockup gauge; the SVG rotate keeps the pivot on the hub. */
function NeedleLine() {
  const angle = useAnimatedNumber(62, -80, 1.6);
  return (
    <g transform={`rotate(${angle} 100 100)`}>
      <line x1="100" y1="100" x2="100" y2="35" stroke="#0F2E1D" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

/** Small animated "app screen" for each solution step (illustration, not live data). */
export default function PhoneScreen({ step }: { step: number }) {
  const { t, i18n } = useTranslation();
  const n = (v: number | string) => localDigits(v, i18n.language);

  return (
    <motion.div
      key={step}
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45 }}
      className="flex h-full flex-col gap-3 p-4 text-slate-800"
    >
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>{t("app.name")}</span>
        <span>{t("landing.phone.upazila")}</span>
      </div>

      {step === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <motion.div
            className="flex h-20 w-20 items-center justify-center rounded-full bg-leaf-700 text-3xl text-white"
            animate={{ boxShadow: ["0 0 0 0 rgba(46,125,50,0.5)", "0 0 0 22px rgba(46,125,50,0)"] }}
            transition={{ repeat: Infinity, duration: 1.4 }}
          >
            🎤
          </motion.div>
          <p className="text-sm text-slate-500">{t("landing.phone.listening")}</p>
          <motion.p
            className="rounded-xl bg-leaf-50 px-3 py-2 text-center font-semibold"
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            transition={{ duration: 1.6, delay: 0.3 }}
          >
            “{t("landing.phone.said")}”
          </motion.p>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
            className="rounded-full bg-risk-low/15 px-3 py-1 text-sm font-semibold text-risk-low"
          >
            ✓ {t("landing.phone.saved")}
          </motion.span>
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-1 flex-col items-center justify-center gap-2">
          <svg viewBox="0 0 200 120" className="w-full max-w-[220px]" aria-hidden="true">
            <path d="M20 100 A80 80 0 0 1 73 25" stroke="#16A34A" strokeWidth="16" fill="none" />
            <path d="M73 25 A80 80 0 0 1 127 25" stroke="#CA8A04" strokeWidth="16" fill="none" />
            <path d="M127 25 A80 80 0 0 1 180 100" stroke="#DC2626" strokeWidth="16" fill="none" />
            <NeedleLine />
            <circle cx="100" cy="100" r="8" fill="#0F2E1D" />
          </svg>
          <p className="flex items-center gap-2 text-lg font-bold"><CropIcon code="potato" size={30} /> {t("landing.phone.potato")}</p>
          <p className="text-3xl font-bold text-risk-high">{n(143)}%</p>
          <p className="text-sm text-slate-500">{t("landing.phone.ofDemand")} · {t("landing.phone.risk")}</p>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-1 flex-col justify-center gap-3">
          <p className="rounded-lg bg-risk-high/10 px-3 py-2 text-sm font-semibold text-risk-high">
            ⚠ {t("landing.phone.shift")}
          </p>
          {[
            { code: "potato", label: t("landing.phone.potato"), from: 100, to: 70, color: "bg-risk-high" },
            { code: "maize", label: t("landing.phone.toMaize"), from: 20, to: 45, color: "bg-leaf-500" },
            { code: "sweet_pumpkin", label: t("landing.phone.toPumpkin"), from: 10, to: 30, color: "bg-gold-500" },
          ].map((bar) => (
            <div key={bar.label} className="flex flex-col gap-1">
              <span className="flex items-center gap-2 text-sm font-semibold"><CropIcon code={bar.code} size={22} /> {bar.label}</span>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  className={`h-full rounded-full ${bar.color}`}
                  initial={{ width: `${bar.from}%` }}
                  animate={{ width: `${bar.to}%` }}
                  transition={{ duration: 1.4, delay: 0.3, ease: "easeInOut" }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-1 flex-col justify-center gap-2">
          <p className="text-sm font-semibold">{t("landing.phone.price")} · {n("2024-25")}</p>
          <svg viewBox="0 0 220 120" className="w-full" aria-hidden="true">
            <motion.path
              d="M10 30 C50 25, 70 28, 95 40 S140 95, 210 100"
              stroke="#DC2626"
              strokeWidth="4"
              fill="none"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.8 }}
            />
            <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9 }}>
              <circle cx="70" cy="29" r="9" fill="#D4A017" />
              <text x="70" y="33" textAnchor="middle" fontSize="11" fill="#0F2E1D">!</text>
            </motion.g>
          </svg>
          <p className="rounded-lg bg-gold-100 px-3 py-2 text-sm font-semibold text-gold-700">⏳ {t("landing.phone.warn")}</p>
        </div>
      )}
    </motion.div>
  );
}
