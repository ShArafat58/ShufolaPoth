import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Reveal from "../ui/Reveal";

/** The boom-and-bust cycle; the highlight moves step by step. */
export default function CycleLoop() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const steps = t("landing.cycle.steps", { returnObjects: true }) as string[];
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const timer = window.setInterval(() => setActive((a) => (a + 1) % steps.length), 1600);
    return () => window.clearInterval(timer);
  }, [reduce, steps.length]);

  return (
    <section className="px-4 pb-24 text-white">
      <Reveal className="mx-auto max-w-6xl">
        <h2 className="mb-8 text-center text-3xl md:text-4xl">{t("landing.cycle.title")}</h2>
        <ol className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
          {steps.map((step, i) => (
            <li key={step} className="flex flex-1 flex-col items-center gap-3 md:flex-row">
              <motion.div
                animate={{
                  scale: active === i ? 1.06 : 1,
                  backgroundColor: active === i ? "rgba(220,38,38,0.55)" : "rgba(255,255,255,0.12)",
                }}
                transition={{ duration: 0.4 }}
                className="w-full rounded-xl border border-white/25 px-4 py-4 text-center font-semibold backdrop-blur-md"
              >
                {step}
              </motion.div>
              {i < steps.length - 1 && (
                <span aria-hidden="true" className="text-2xl text-gold-300 md:rotate-0">
                  <span className="md:hidden">↓</span>
                  <span className="hidden md:inline">→</span>
                </span>
              )}
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}