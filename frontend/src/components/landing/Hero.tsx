import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "motion/react";
import type { MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import MagneticButton from "./MagneticButton";

const ROLES = [
  { key: "farmer", icon: "👨‍🌾", to: "/farmer" },
  { key: "officer", icon: "👨‍💼", to: "/officer" },
] as const;

export default function Hero() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const mx = useMotionValue(50);
  const my = useMotionValue(40);
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${mx}% ${my}%, rgba(242,210,122,0.09), transparent 65%)`;

  function onMove(event: MouseEvent<HTMLElement>) {
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mx.set(((event.clientX - rect.left) / rect.width) * 100);
    my.set(((event.clientY - rect.top) / rect.height) * 100);
  }

  const words = t("landing.headline").split(" ");

  return (
    <section
      onMouseMove={onMove}
      className="relative flex min-h-[100svh] items-center justify-center px-4 pb-16 pt-28 text-center text-white"
    >
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: spotlight }} />

      <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-6">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-full border border-gold-300/50 bg-white/10 px-4 py-1.5 text-sm font-medium text-gold-300 backdrop-blur-sm"
        >
          {t("landing.eyebrow")}
        </motion.span>

        <h1 className="text-5xl leading-tight drop-shadow-lg sm:text-6xl md:text-8xl">
          {words.map((word, i) => (
            <motion.span
              key={`${word}-${i}`}
              className="mr-3 inline-block last:mr-0"
              initial={reduce ? false : { opacity: 0, y: 30, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.35 + i * 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className={i === words.length - 1 ? "bg-gradient-to-r from-gold-300 to-gold-500 bg-clip-text text-transparent" : ""}>
                {word}
              </span>
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="max-w-2xl text-lg text-white/90 drop-shadow md:text-xl"
        >
          {t("landing.sub")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.15, duration: 0.6 }}
          className="mt-4 flex w-full flex-col items-center gap-4"
        >
          <p className="text-xl font-semibold text-white">{t("landing.who")}</p>
          <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
            {ROLES.map((role) => (
              <MagneticButton
                key={role.key}
                onActivate={() => navigate(role.to)}
                className="rounded-2xl border border-white/40 bg-white/15 p-5 text-left shadow-glass backdrop-blur-md transition-colors hover:border-gold-300 hover:bg-white/25"
              >
                <span className="flex items-center gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-3xl shadow">
                    {role.icon}
                  </span>
                  <span className="flex flex-col">
                    <span className="text-xl font-bold text-white">{t(`landing.${role.key}.title`)}</span>
                    <span className="text-sm text-white/85">{t(`landing.${role.key}.desc`)}</span>
                  </span>
                  <span aria-hidden="true" className="ml-auto text-2xl text-gold-300 transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </MagneticButton>
            ))}
          </div>
        </motion.div>

        <motion.a
          href="#problem"
          className="mt-6 flex flex-col items-center gap-1 text-sm text-white/80"
          animate={reduce ? undefined : { y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          {t("landing.scroll")}
          <span aria-hidden="true">↓</span>
        </motion.a>
      </div>
    </section>
  );
}
