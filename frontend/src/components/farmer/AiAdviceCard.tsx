import { motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSpeech } from "../../hooks/useSpeech";
import { getFarmerAdvice } from "../../services/farmers";
import type { FarmerAdvice } from "../../types";
import { apiErrorMessage } from "../../utils/apiError";
import Button from "../ui/Button";
import GlassCard from "../ui/GlassCard";

/** Personal advice written by AI (or by simple rules if AI is busy), with a read-aloud button. */
export default function AiAdviceCard({ farmerId }: { farmerId: string }) {
  const { t, i18n } = useTranslation();
  const lang: "bn" | "en" = i18n.language === "en" ? "en" : "bn";
  const reduce = useReducedMotion();
  const [advice, setAdvice] = useState<FarmerAdvice | null>(null);
  const [error, setError] = useState("");
  const { canSpeak, speaking, speak, stop } = useSpeech(lang);

  const load = useCallback(() => {
    setAdvice(null);
    setError("");
    getFarmerAdvice(farmerId, lang)
      .then(setAdvice)
      .catch((e) => setError(apiErrorMessage(e, t)));
  }, [farmerId, lang, t]);

  useEffect(load, [load]);

  const paragraphs = advice?.text.split(/\n\s*\n/).filter((p) => p.trim()) ?? [];

  return (
    <GlassCard className="relative overflow-hidden bg-white/80">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold-300/30 blur-3xl" />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-leaf-900">✨ {t("advice.title")}</h2>
          {advice && (
            <p className="text-xs font-semibold text-slate-500">
              {advice.source === "ai" ? t("advice.byAi") : t("advice.byRules")}
            </p>
          )}
        </div>
        {advice && (
          canSpeak ? (
            <Button
              variant={speaking ? "gold" : "secondary"}
              className="min-h-[44px] px-4"
              onClick={() => (speaking ? stop() : speak(paragraphs.join(" ")))}
              aria-pressed={speaking}
            >
              {speaking ? `⏹ ${t("advice.stop")}` : `🔊 ${t("advice.listen")}`}
            </Button>
          ) : (
            <span className="max-w-[16rem] text-right text-xs text-slate-500">{t("advice.noVoice")}</span>
          )
        )}
      </div>

      {error ? (
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className="text-risk-high">{error}</p>
          <Button variant="secondary" onClick={load}>{t("common.retry")}</Button>
        </div>
      ) : !advice ? (
        <div className="flex flex-col gap-3" aria-busy="true" aria-live="polite">
          <p className="flex items-center gap-2 font-semibold text-leaf-700">
            <motion.span
              aria-hidden="true"
              animate={reduce ? undefined : { rotate: [0, 15, -15, 0] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              🌱
            </motion.span>
            {t("advice.writing")}
          </p>
          {[100, 92, 96, 70].map((w, i) => (
            <div key={i} className="h-3.5 animate-pulse rounded-full bg-leaf-100" style={{ width: `${w}%` }} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3 text-[1.05rem] leading-relaxed text-slate-800" aria-live="polite">
          {paragraphs.map((p, i) => (
            <motion.p
              key={`${advice.lang}-${i}`}
              initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: i * 0.25, duration: 0.5 }}
            >
              {p}
            </motion.p>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
