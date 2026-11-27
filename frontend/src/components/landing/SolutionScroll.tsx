import { AnimatePresence, useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { localDigits } from "../../utils/banglaDigits";
import Reveal from "../ui/Reveal";
import PhoneScreen from "./PhoneScreens";

type Step = { title: string; desc: string };

function PhoneFrame({ step }: { step: number }) {
  return (
    <div className="relative mx-auto h-[440px] w-[240px] rounded-[2.5rem] border-[10px] border-leaf-900 bg-white shadow-2xl">
      <div className="absolute left-1/2 top-2 h-4 w-20 -translate-x-1/2 rounded-full bg-leaf-900" />
      <div className="h-full overflow-hidden rounded-[1.8rem] pt-6">
        <AnimatePresence mode="wait">
          <PhoneScreen step={step} />
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * Desktop: the phone stays still (sticky) while the four steps scroll past, and its screen changes.
 * Mobile: each step shows with its own small phone.
 */
export default function SolutionScroll() {
  const { t, i18n } = useTranslation();
  const steps = t("landing.solution.steps", { returnObjects: true }) as Step[];
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start center", "end center"] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setActive(Math.min(steps.length - 1, Math.max(0, Math.floor(p * steps.length))));
  });

  return (
    <section className="px-4 py-24 text-white">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mb-12 text-center">
          <p className="mb-2 font-semibold uppercase tracking-widest text-gold-300">{t("landing.solution.kicker")}</p>
          <h2 className="text-4xl md:text-5xl">{t("landing.solution.title")}</h2>
        </Reveal>

        {/* Desktop: sticky phone */}
        <div ref={ref} className="hidden gap-12 md:grid md:grid-cols-2">
          <div className="flex flex-col">
            {steps.map((step, i) => (
              <div key={step.title} className="flex min-h-[70vh] items-center">
                <div
                  className={`rounded-2xl border p-6 backdrop-blur-md transition-all duration-500 ${
                    active === i ? "border-gold-300 bg-white/20 shadow-glass" : "border-white/15 bg-white/5 opacity-60"
                  }`}
                >
                  <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-gold-500 font-bold text-leaf-900">
                    {localDigits(i + 1, i18n.language)}
                  </span>
                  <h3 className="mb-2 text-3xl">{step.title}</h3>
                  <p className="text-lg text-white/85">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="relative">
            <div className="sticky top-[calc(50vh-220px)]">
              <PhoneFrame step={active} />
            </div>
          </div>
        </div>

        {/* Mobile: stacked */}
        <div className="flex flex-col gap-10 md:hidden">
          {steps.map((step, i) => (
            <Reveal key={step.title} className="flex flex-col gap-4">
              <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md">
                <span className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-gold-500 font-bold text-leaf-900">
                  {localDigits(i + 1, i18n.language)}
                </span>
                <h3 className="mb-1 text-2xl">{step.title}</h3>
                <p className="text-white/85">{step.desc}</p>
              </div>
              <PhoneFrame step={i} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}