import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Footer from "../../components/layout/Footer";
import Navbar from "../../components/layout/Navbar";
import ResponsiveBackground from "../../components/layout/ResponsiveBackground";
import CropIcon from "../../components/ui/CropIcon";
import GlassCard from "../../components/ui/GlassCard";
import Reveal from "../../components/ui/Reveal";
import { localDigits } from "../../utils/banglaDigits";

type Stat = { value: string; label: string; source: string; url: string };
type Row = { crop: string; name: string; supply: number; demand: number };
type Card = { icon: string; title: string; text: string };
type RoleCard = { key: string; icon: string; title: string; why: string; can: string[]; cannot: string; cta: string; to: string };
type FlowStep = { who: string; text: string };
type Honesty = { what: string; state: "real" | "sample"; note: string };
type Impact = { who: string; text: string };

const ROLE_STYLE: Record<string, string> = {
  farmer: "from-leaf-500 to-leaf-700",
  officer: "from-gold-500 to-gold-700",
  admin: "from-leaf-800 to-leaf-900",
};

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <Reveal className="mb-6 text-center">
        <h2 className="text-3xl text-leaf-900 md:text-4xl">{title}</h2>
        {lead && <p className="mx-auto mt-2 max-w-3xl text-lg text-slate-700">{lead}</p>}
      </Reveal>
      {children}
    </section>
  );
}

/** The project explained for judges and visitors: problem, data, solution, roles, flow, AI, honesty, impact. */
export default function Guide() {
  const { t, i18n } = useTranslation();
  const reduce = useReducedMotion();
  const n = (v: number | string) => localDigits(v, i18n.language);
  const arr = <T,>(key: string) => t(`guide.${key}`, { returnObjects: true }) as T[];
  const cycle = arr<string>("cycle");
  const rows = arr<Row>("chartRows");
  const max = Math.max(...rows.flatMap((r) => [r.supply, r.demand]));
  const jumps = ["problem", "data", "solution", "roles", "flow", "ai", "honesty", "impact"];

  return (
    <>
      <ResponsiveBackground image="guide" overlay="none" />
      <Navbar solid />
      <main className="mx-auto flex max-w-6xl flex-col gap-20 px-4 pb-20 pt-28">
        {/* Hero */}
        <header className="text-center text-leaf-900">
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-semibold uppercase tracking-widest text-gold-700">
            {t("guide.kicker")}
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 20, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.7 }} className="mt-2 text-4xl md:text-6xl">
            {t("guide.title")}
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mx-auto mt-4 max-w-3xl text-lg text-slate-700 md:text-xl">
            {t("guide.lead")}
          </motion.p>
          <nav aria-label={t("guide.kicker")} className="mt-6 flex flex-wrap justify-center gap-2">
            {jumps.map((j, i) => (
              <motion.a
                key={j}
                href={`#${j}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.05 }}
                className="rounded-full border border-leaf-200 bg-white/70 px-4 py-2 text-sm font-semibold text-leaf-800 shadow-sm backdrop-blur-md transition hover:bg-leaf-700 hover:text-white"
              >
                {t(`guide.jump.${j}`)}
              </motion.a>
            ))}
          </nav>
        </header>

        {/* Problem */}
        <Section id="problem" title={t("guide.problemTitle")} lead={t("guide.problemLead")}>
          <div className="grid gap-3 md:grid-cols-5">
            {cycle.map((c, i) => (
              <Reveal key={c} delay={i * 0.1}>
                <div className={`relative flex h-full flex-col items-center justify-center rounded-2xl p-4 text-center font-bold shadow-lg ${i === 3 || i === 4 ? "bg-red-50 text-risk-high" : "bg-white/85 text-leaf-900"}`}>
                  <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-gold-500 text-leaf-900">{n(i + 1)}</span>
                  {c}
                  {i < cycle.length - 1 && <span aria-hidden="true" className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-2xl text-gold-700 md:block">➜</span>}
                </div>
              </Reveal>
            ))}
          </div>
          <motion.p
            aria-hidden="true"
            className="mt-3 text-center text-3xl text-gold-700"
            animate={reduce ? undefined : { rotate: [0, 360] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          >
            ↻
          </motion.p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {arr<Stat>("stats").map((s, i) => (
              <Reveal key={s.value} delay={i * 0.1}>
                <GlassCard className="h-full bg-white/85">
                  <p className="text-3xl font-bold text-risk-high">{s.value}</p>
                  <p className="mt-1 text-slate-800">{s.label}</p>
                  <a href={s.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-leaf-700 underline underline-offset-2">
                    {t("farmerResult.source", { source: s.source })} ↗
                  </a>
                </GlassCard>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* Data chart */}
        <Section id="data" title={t("guide.dataTitle")} lead={t("guide.dataLead")}>
          <GlassCard className="bg-white/85">
            <div className="mb-4 flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
              <span className="flex items-center gap-2"><span className="h-3 w-6 rounded bg-leaf-700" /> {t("guide.supply")}</span>
              <span className="flex items-center gap-2"><span className="h-3 w-6 rounded bg-gold-500" /> {t("guide.demand")}</span>
              <span className="ml-auto text-slate-500">{t("guide.chartUnit")}</span>
            </div>
            <ul className="flex flex-col gap-5">
              {rows.map((r, i) => {
                const surplus = r.supply > r.demand;
                return (
                  <li key={r.crop} className="grid grid-cols-[minmax(6rem,9rem)_1fr] items-center gap-3">
                    <span className="flex items-center gap-2 font-bold text-leaf-900"><CropIcon code={r.crop} size={30} /> {r.name}</span>
                    <div className="flex flex-col gap-1.5">
                      {[{ v: r.supply, c: "bg-leaf-700" }, { v: r.demand, c: "bg-gold-500" }].map((b, j) => (
                        <div key={j} className="flex items-center gap-2">
                          <motion.div
                            className={`h-4 rounded-full ${b.c}`}
                            initial={reduce ? false : { width: 0 }}
                            whileInView={{ width: `${(b.v / max) * 85}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, delay: i * 0.1 + j * 0.15 }}
                          />
                          <span className="text-sm font-semibold text-slate-700">{n(b.v)}</span>
                        </div>
                      ))}
                      <span className={`w-fit rounded-full px-2 py-0.5 text-xs font-bold ${surplus ? "bg-red-50 text-risk-high" : "bg-leaf-50 text-leaf-800"}`}>
                        {surplus ? "▲" : "▼"} {n(Math.abs(Math.round((r.supply / r.demand - 1) * 100)))}%
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-xs text-slate-600">{t("guide.chartNote")}</p>
          </GlassCard>
        </Section>

        {/* Solution */}
        <Section id="solution" title={t("guide.solutionTitle")}>
          <div className="grid gap-4 md:grid-cols-3">
            {arr<Card>("solution").map((c, i) => (
              <Reveal key={c.title} delay={i * 0.12}>
                <motion.div whileHover={reduce ? undefined : { y: -6 }} className="h-full">
                  <GlassCard className="h-full bg-white/85">
                    <p className="text-4xl" aria-hidden="true">{c.icon}</p>
                    <h3 className="mt-2 text-2xl text-leaf-900">{c.title}</h3>
                    <p className="mt-1 text-slate-700">{c.text}</p>
                  </GlassCard>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* Roles */}
        <Section id="roles" title={t("guide.rolesTitle")} lead={t("guide.rolesLead")}>
          <div className="grid gap-5 lg:grid-cols-3">
            {arr<RoleCard>("roles").map((r, i) => (
              <Reveal key={r.key} delay={i * 0.12}>
                <div className="flex h-full flex-col overflow-hidden rounded-3xl bg-white/95 shadow-xl">
                  <div className={`bg-gradient-to-br ${ROLE_STYLE[r.key]} p-5 text-white`}>
                    <p className="text-4xl" aria-hidden="true">{r.icon}</p>
                    <h3 className="mt-1 text-2xl">{r.title}</h3>
                    <p className="mt-1 text-sm text-white/90">{r.why}</p>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <p className="text-sm font-bold uppercase tracking-wide text-leaf-700">{t("guide.canLabel")}</p>
                    <ul className="flex flex-col gap-1.5 text-slate-800">
                      {r.can.map((c) => <li key={c} className="flex gap-2"><span className="text-risk-low">✓</span>{c}</li>)}
                    </ul>
                    <p className="text-sm font-bold uppercase tracking-wide text-slate-500">{t("guide.cannotLabel")}</p>
                    <p className="flex gap-2 text-slate-700"><span className="text-risk-high">✕</span>{r.cannot}</p>
                    <Link to={r.to} className="mt-auto inline-flex min-h-[44px] items-center justify-center rounded-xl bg-leaf-700 px-4 font-bold text-white transition hover:bg-leaf-800">
                      {r.cta} →
                    </Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* Flow */}
        <Section id="flow" title={t("guide.flowTitle")}>
          <ol className="relative mx-auto flex max-w-3xl flex-col gap-4 border-l-4 border-gold-500 pl-6">
            {arr<FlowStep>("flow").map((f, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <li className="relative rounded-2xl bg-white/85 p-4 shadow">
                  <span className="absolute -left-[2.6rem] top-4 flex h-8 w-8 items-center justify-center rounded-full bg-gold-500 font-bold text-leaf-900">{n(i + 1)}</span>
                  <span className="mr-2 rounded-full bg-leaf-700 px-3 py-0.5 text-sm font-bold text-white">{f.who}</span>
                  <span className="text-slate-800">{f.text}</span>
                </li>
              </Reveal>
            ))}
          </ol>
        </Section>

        {/* AI */}
        <Section id="ai" title={t("guide.aiTitle")} lead={t("guide.aiLead")}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {arr<Card>("ai").map((c, i) => (
              <Reveal key={c.title} delay={i * 0.08}>
                <GlassCard className="h-full bg-white/85">
                  <p className="text-3xl" aria-hidden="true">{c.icon}</p>
                  <h3 className="mt-1 text-xl text-leaf-900">{c.title}</h3>
                  <p className="mt-1 text-sm text-slate-700">{c.text}</p>
                </GlassCard>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <GlassCard className="mt-4 bg-white/85">
              <h3 className="text-xl text-leaf-900">🛡️ {t("guide.guardsTitle")}</h3>
              <ul className="mt-2 grid gap-2 md:grid-cols-2">
                {arr<string>("guards").map((g) => <li key={g} className="flex gap-2 text-slate-800"><span className="text-risk-low">✓</span>{g}</li>)}
              </ul>
            </GlassCard>
          </Reveal>
        </Section>

        {/* Honesty */}
        <Section id="honesty" title={t("guide.honestyTitle")}>
          <GlassCard className="overflow-x-auto bg-white/85">
            <table className="w-full text-left">
              <tbody>
                {arr<Honesty>("honesty").map((h) => (
                  <tr key={h.what} className="border-b border-leaf-100 last:border-0">
                    <th scope="row" className="py-3 pr-3 font-semibold text-slate-900">{h.what}</th>
                    <td className="py-3 pr-3">
                      <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${h.state === "real" ? "bg-leaf-50 text-leaf-800" : "bg-gold-100 text-gold-700"}`}>
                        {h.state === "real" ? `✅ ${t("guide.real")}` : `🧪 ${t("guide.sample")}`}
                      </span>
                    </td>
                    <td className="py-3 text-sm text-slate-600">{h.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>
        </Section>

        {/* Impact */}
        <Section id="impact" title={t("guide.impactTitle")}>
          <div className="grid gap-4 md:grid-cols-3">
            {arr<Impact>("impact").map((m, i) => (
              <Reveal key={m.who} delay={i * 0.1}>
                <GlassCard className="h-full bg-white/85">
                  <h3 className="text-2xl text-leaf-900">{m.who}</h3>
                  <p className="mt-1 text-slate-700">{m.text}</p>
                </GlassCard>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <GlassCard className="mt-4 border-gold-300 bg-gold-100/90">
              <h3 className="text-xl text-leaf-900">🧪 {t("guide.exampleTitle")}</h3>
              <p className="mt-1 text-slate-800">{t("guide.example")}</p>
            </GlassCard>
          </Reveal>
          <Reveal>
            <GlassCard className="mt-4 bg-white/85">
              <h3 className="text-xl text-leaf-900">🧰 {t("guide.techTitle")}</h3>
              <ul className="mt-2 grid gap-2 md:grid-cols-2">
                {arr<string>("tech").map((x) => <li key={x} className="flex gap-2 text-slate-800"><span className="text-leaf-700">•</span>{x}</li>)}
              </ul>
            </GlassCard>
          </Reveal>
        </Section>

        {/* CTA */}
        <Reveal>
          <div className="rounded-3xl bg-gradient-to-br from-leaf-700 to-leaf-900 p-8 text-center text-white shadow-2xl">
            <h2 className="text-3xl md:text-4xl">{t("guide.ctaTitle")}</h2>
            <p className="mt-2 text-white/90">{t("guide.ctaLead")}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {arr<RoleCard>("roles").map((r) => (
                <Link key={r.key} to={r.to} className="rounded-xl bg-white px-5 py-3 font-bold text-leaf-800 transition hover:bg-gold-300">
                  {r.icon} {r.cta}
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
      </main>
      <Footer />
    </>
  );
}
