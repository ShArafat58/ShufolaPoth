import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import CrowdGauge from "../../components/charts/CrowdGauge";
import Footer from "../../components/layout/Footer";
import Navbar from "../../components/layout/Navbar";
import ResponsiveBackground from "../../components/layout/ResponsiveBackground";
import CropIcon from "../../components/ui/CropIcon";
import GlassCard from "../../components/ui/GlassCard";
import Reveal from "../../components/ui/Reveal";
import SourceLink from "../../components/ui/SourceLink";
import type { Risk } from "../../types";
import { localDigits } from "../../utils/banglaDigits";

type Event = { when: string; title: string; stat: string; text: string; source: string; url: string; ratio: number; if: string };
type Bar = { label: string; price: number; cost: number };

// FY2024-25 figures used by the simulation (sources in the page).
const PRODUCTION_CRORE_T = 1.157;
const AREA_THOUSAND_HA = 521;
const DEMAND_CRORE_T = 0.9;
const DEMAND_URL = "https://online91.thedailystar.net/opinion/views/news/how-balance-potato-farmers-gains-consumers-needs-4031841";

const riskOf = (ratio: number): Risk => (ratio <= 0.9 ? "low" : ratio <= 1.1 ? "mid" : "high");

/** Replays the 2024-25 potato crash from real news, and shows where ShufolaPoth would have warned. */
export default function TimeMachine() {
  const { t, i18n } = useTranslation();
  const reduce = useReducedMotion();
  const lang = i18n.language;
  const n = (v: number | string) => localDigits(v, lang);
  const events = t("tm.events", { returnObjects: true }) as Event[];
  const bars = t("tm.chart", { returnObjects: true }) as Bar[];
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [moved, setMoved] = useState(0);

  useEffect(() => {
    if (!playing) return;
    if (step >= events.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStep((s) => s + 1), 3200);
    return () => window.clearTimeout(timer);
  }, [playing, step, events.length]);

  const ev = events[step];
  const production = PRODUCTION_CRORE_T * (1 - moved / AREA_THOUSAND_HA);
  const simRatio = production / DEMAND_CRORE_T;
  const maxBar = Math.max(...bars.map((b) => b.cost));

  return (
    <>
      <ResponsiveBackground image="landing" overlay="dark" />
      <Navbar solid />
      <main className="mx-auto flex max-w-6xl flex-col gap-16 px-4 pb-20 pt-28 text-white">
        <header className="text-center">
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-semibold uppercase tracking-widest text-gold-300">
            ⏳ {t("tm.kicker")}
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 20, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.7 }} className="mt-2 flex flex-wrap items-center justify-center gap-3 text-4xl md:text-6xl">
            <CropIcon code="potato" size={56} /> {t("tm.title")}
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mx-auto mt-4 max-w-3xl text-lg text-white/90">
            {t("tm.lead")}
          </motion.p>
        </header>

        {/* Timeline */}
        <section aria-label={t("tm.kicker")}>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (step >= events.length - 1) setStep(0);
                setPlaying((p) => !p);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gold-500 px-5 font-bold text-leaf-900 shadow-lg transition hover:bg-gold-300"
            >
              {playing ? `⏸ ${t("tm.pause")}` : `▶ ${t("tm.play")}`}
            </button>
            <span className="text-sm text-white/80" aria-live="polite">{t("tm.step", { n: n(step + 1), total: n(events.length) })}</span>
          </div>
          <ol className="mb-6 grid grid-cols-3 gap-2 md:grid-cols-6">
            {events.map((e, i) => (
              <li key={e.when}>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStep(i);
                  }}
                  aria-current={i === step ? "step" : undefined}
                  className={`relative w-full overflow-hidden rounded-xl border px-2 py-2 text-left text-xs font-semibold transition md:text-sm ${
                    i === step ? "border-gold-300 bg-white text-leaf-900" : i < step ? "border-white/30 bg-white/25 text-white" : "border-white/20 bg-white/10 text-white/80 hover:bg-white/20"
                  }`}
                >
                  {e.when}
                  {i === step && playing && !reduce && (
                    <motion.span className="absolute bottom-0 left-0 h-1 bg-gold-500" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 3.2, ease: "linear" }} />
                  )}
                </button>
              </li>
            ))}
          </ol>

          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.35 }}>
                <GlassCard className="h-full bg-white/95 text-slate-900">
                  <p className="text-sm font-bold uppercase tracking-wide text-slate-500">📰 {t("tm.real")}</p>
                  <p className="mt-2 text-sm font-semibold text-leaf-700">{ev.when}</p>
                  <h2 className="mt-1 text-2xl text-leaf-900 md:text-3xl">{ev.title}</h2>
                  <p className={`mt-3 inline-block rounded-xl px-4 py-2 text-2xl font-bold md:text-3xl ${ev.ratio > 1.1 ? "bg-red-50 text-risk-high" : "bg-gold-100 text-gold-700"}`}>{ev.stat}</p>
                  <p className="mt-3 text-lg text-slate-800">{ev.text}</p>
                  <SourceLink href={ev.url} source={ev.source} className="mt-4" />
                </GlassCard>
              </motion.div>
            </AnimatePresence>
            <GlassCard className="flex flex-col items-center gap-3 border-gold-300 bg-leaf-900/70 text-center text-white">
              <p className="text-sm font-bold uppercase tracking-wide text-gold-300">🌱 {t("tm.ifTitle")}</p>
              <div className="w-full max-w-[240px] rounded-2xl bg-white p-3">
                <CrowdGauge ratio={ev.ratio} risk={riskOf(ev.ratio)} label={`${t(`risk.${riskOf(ev.ratio)}`)} · ${n(Math.round(ev.ratio * 100))}%`} />
              </div>
              <AnimatePresence mode="wait">
                <motion.p key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-base leading-relaxed">
                  {ev.if}
                </motion.p>
              </AnimatePresence>
              <p className="mt-auto text-xs text-white/70">{t("tm.ifNote")}</p>
            </GlassCard>
          </div>
        </section>

        {/* Price vs cost */}
        <Reveal>
          <GlassCard className="bg-white/95 text-slate-900">
            <h2 className="text-2xl text-leaf-900 md:text-3xl">{t("tm.chartTitle")}</h2>
            <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
              <span className="flex items-center gap-2"><span className="h-3 w-6 rounded bg-risk-high" /> {t("tm.price")}</span>
              <span className="flex items-center gap-2"><span className="h-3 w-6 rounded bg-slate-400" /> {t("tm.cost")}</span>
            </div>
            <ul className="mt-5 flex flex-col gap-5">
              {bars.map((b, i) => (
                <li key={b.label}>
                  <p className="mb-1.5 font-bold text-leaf-900">{b.label}</p>
                  {[{ v: b.price, c: "bg-risk-high" }, { v: b.cost, c: "bg-slate-400" }].map((x, j) => (
                    <div key={j} className="mb-1 flex items-center gap-2">
                      <motion.div
                        className={`h-5 rounded-full ${x.c}`}
                        initial={reduce ? false : { width: 0 }}
                        whileInView={{ width: `${(x.v / maxBar) * 85}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.9, delay: i * 0.15 + j * 0.1 }}
                      />
                      <span className="text-sm font-bold text-slate-800">৳{n(x.v)}</span>
                    </div>
                  ))}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-slate-600">{t("tm.chartNote")}</p>
          </GlassCard>
        </Reveal>

        {/* Simulation */}
        <Reveal>
          <GlassCard className="bg-white/95 text-slate-900">
            <h2 className="text-2xl text-leaf-900 md:text-3xl">🧮 {t("tm.simTitle")}</h2>
            <p className="mt-1 text-slate-700">{t("tm.simLead")}</p>
            <div className="mt-6 grid items-center gap-6 md:grid-cols-[1.3fr_1fr]">
              <div>
                <label htmlFor="tm-slider" className="flex flex-wrap items-baseline justify-between gap-2 font-bold text-leaf-900">
                  {t("tm.simLabel")}
                  <span className="text-3xl text-gold-700">{n(moved)} <span className="text-base">{t("tm.thousandHa")}</span></span>
                </label>
                <input
                  id="tm-slider"
                  type="range"
                  min={0}
                  max={120}
                  step={2}
                  value={moved}
                  onChange={(e) => setMoved(Number(e.target.value))}
                  className="mt-3 h-3 w-full cursor-pointer accent-leaf-700"
                />
                <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-slate-600">
                  <button type="button" onClick={() => setMoved(0)} className="underline underline-offset-2">{t("tm.simHint1")}</button>
                  <button type="button" onClick={() => setMoved(64)} className="underline underline-offset-2">{t("tm.simHint2")}</button>
                  <button type="button" onClick={() => setMoved(116)} className="underline underline-offset-2">{t("tm.simHint3")}</button>
                </div>
                <dl className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-leaf-50 p-4">
                    <dt className="text-sm text-slate-600">{t("tm.production")}</dt>
                    <dd className="text-2xl font-bold text-leaf-900">{n(production.toFixed(2))} {t("tm.crore")}</dd>
                    <dd className={`text-sm font-bold ${simRatio > 1.1 ? "text-risk-high" : simRatio > 0.9 ? "text-gold-700" : "text-risk-low"}`}>{t("tm.ofDemand", { pct: n(Math.round(simRatio * 100)) })}</dd>
                  </div>
                  <div className="rounded-2xl bg-gold-100/70 p-4">
                    <dt className="text-sm text-slate-600">{t("tm.freed")}</dt>
                    <dd className="text-2xl font-bold text-leaf-900">{n(moved)} {t("tm.thousandHa")}</dd>
                  </div>
                </dl>
              </div>
              <div className="mx-auto w-full max-w-[280px]">
                <CrowdGauge ratio={simRatio} risk={riskOf(simRatio)} label={`${t(`risk.${riskOf(simRatio)}`)} · ${n(Math.round(simRatio * 100))}%`} />
              </div>
            </div>
            <p className="mt-5 text-xs text-slate-600">{t("tm.simNote")}</p>
            <SourceLink href={DEMAND_URL} source="The Daily Star" className="mt-2" />
          </GlassCard>
        </Reveal>

        <Reveal>
          <div className="rounded-3xl bg-gradient-to-br from-leaf-700 to-leaf-900 p-8 text-center shadow-2xl">
            <h2 className="text-3xl md:text-4xl">{t("tm.ctaTitle")}</h2>
            <Link to="/farmer" className="mt-5 inline-flex min-h-[48px] items-center rounded-xl bg-gold-500 px-6 text-lg font-bold text-leaf-900 transition hover:bg-gold-300">
              👨‍🌾 {t("tm.cta")} →
            </Link>
          </div>
        </Reveal>
      </main>
      <Footer />
    </>
  );
}
