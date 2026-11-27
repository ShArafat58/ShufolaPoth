import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Reveal from "../ui/Reveal";

type RoleCard = { key: string; icon: string; title: string; why: string; can: string[]; cta: string; to: string };
const ACCENT: Record<string, string> = { farmer: "from-gold-500/90 to-gold-700/90", officer: "from-leaf-500/90 to-leaf-700/90", admin: "from-leaf-700/90 to-leaf-900/90" };

/** One app, three people: what each can do, with a button to try it. */
export default function RolesStrip() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const roles = t("guide.roles", { returnObjects: true }) as RoleCard[];
  return (
    <section className="px-4 py-16 text-white">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mb-10 text-center">
          <p className="mb-2 font-semibold uppercase tracking-widest text-gold-300">{t("landing.roles.kicker")}</p>
          <h2 className="text-3xl md:text-5xl">{t("landing.roles.title")}</h2>
        </Reveal>
        <div className="grid gap-5 md:grid-cols-3">
          {roles.map((r, i) => (
            <Reveal key={r.key} delay={i * 0.12}>
              <motion.div
                whileHover={reduce ? undefined : { y: -8, rotate: i === 1 ? 0 : i === 0 ? -1 : 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/20 bg-leaf-900/40 shadow-2xl backdrop-blur-md"
              >
                <div className={`bg-gradient-to-br ${ACCENT[r.key]} p-5`}>
                  <p className="text-4xl" aria-hidden="true">{r.icon}</p>
                  <h3 className="mt-1 text-2xl">{r.title}</h3>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <ul className="flex flex-col gap-2 text-white/90">
                    {r.can.slice(0, 3).map((c) => (
                      <li key={c} className="flex gap-2"><span className="text-gold-300">✓</span>{c}</li>
                    ))}
                  </ul>
                  <Link to={r.to} className="mt-auto inline-flex min-h-[44px] items-center justify-center rounded-xl bg-white px-4 font-bold text-leaf-800 transition hover:bg-gold-300">
                    {r.cta} →
                  </Link>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8 text-center">
          <Link to="/guide" className="inline-flex min-h-[44px] items-center rounded-full border border-white/40 bg-white/10 px-6 font-semibold backdrop-blur-md transition hover:bg-white hover:text-leaf-900">
            📖 {t("landing.roles.more")}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
