import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import AdminData from "../../components/admin/AdminData";
import AdminShell from "../../components/admin/AdminShell";
import TrendChart from "../../components/charts/TrendChart";
import CountUp from "../../components/ui/CountUp";
import GlassCard from "../../components/ui/GlassCard";
import Reveal from "../../components/ui/Reveal";
import { useAdminOverview } from "../../hooks/useAdminOverview";
import { localDigits } from "../../utils/banglaDigits";

/** Admin page 1: the national picture in numbers, today's to-do list, daily plans and advice results. */
export default function AdminDashboard() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const reduce = useReducedMotion();
  const n = (v: number | string) => localDigits(v, lang);
  const { data: head } = useAdminOverview();
  const dayLabel = (iso: string) => new Date(iso).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short" });

  const season = head && (
    <span className="rounded-full bg-leaf-900 px-4 py-2 text-sm font-bold text-white shadow">
      🗓️ {t("admin.seasonLine", { season: t(`season.${head.season}`), year: n(head.year) })}
    </span>
  );

  return (
    <AdminShell actions={season}>
      <AdminData>
        {(data) => (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
              {[
                { icon: "👨‍🌾", label: t("admin.kpi.farmers"), value: data.totals.farmers },
                { icon: "🌾", label: t("admin.kpi.bigha"), value: Math.round(data.totals.bigha) },
                { icon: "📍", label: t("admin.kpi.upazilas"), value: data.totals.upazilas },
                { icon: "👨‍💼", label: t("admin.kpi.officers"), value: data.totals.officers },
                { icon: "🚨", label: t("admin.kpi.hot"), value: data.totals.hot_upazilas, alert: data.totals.hot_upazilas > 0 },
                { icon: "📨", label: t("admin.kpi.messages"), value: data.advice.sent },
              ].map((k, i) => (
                <motion.div
                  key={k.label}
                  initial={reduce ? false : { opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.45, delay: 0.08 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={reduce ? undefined : { y: -4 }}
                >
                  <GlassCard className={`h-full ${k.alert ? "border-risk-high/60 bg-red-50/90" : "bg-white/80"}`}>
                    <p className="text-2xl" aria-hidden="true">{k.icon}</p>
                    <p className={`mt-1 text-3xl font-bold ${k.alert ? "text-risk-high" : "text-leaf-900"}`}><CountUp to={k.value} /></p>
                    <p className="text-sm font-semibold text-slate-700">{k.label}</p>
                  </GlassCard>
                </motion.div>
              ))}
            </div>

            {/* To-do */}
            <Reveal>
              <GlassCard className="bg-white/85">
                <h2 className="text-2xl text-leaf-900">✅ {t("admin.todoTitle")}</h2>
                <ul className="mt-3 grid gap-3 md:grid-cols-3">
                  {[
                    {
                      tone: data.totals.hot_upazilas ? "bg-red-50" : "bg-leaf-50",
                      title: data.totals.hot_upazilas ? `🚨 ${t("admin.todo.hot", { n: n(data.totals.hot_upazilas) })}` : `🎉 ${t("admin.todo.noHot")}`,
                      desc: t("admin.todo.hotDesc"),
                      to: "/admin/map",
                      btn: t("admin.todo.hotBtn"),
                    },
                    {
                      tone: data.active_without_demand ? "bg-gold-100/70" : "bg-leaf-50",
                      title: `📏 ${t("admin.todo.demand", { n: n(data.active_without_demand) })}`,
                      desc: t("admin.todo.demandDesc"),
                      to: "/admin/demand",
                      btn: t("admin.todo.demandBtn"),
                    },
                    {
                      tone: data.idle_officers ? "bg-gold-100/70" : "bg-leaf-50",
                      title: `👨‍💼 ${t("admin.todo.idle", { n: n(data.idle_officers) })}`,
                      desc: t("admin.todo.idleDesc"),
                      to: "/admin/officers",
                      btn: t("admin.todo.idleBtn"),
                    },
                  ].map((item, i) => (
                    <motion.li
                      key={item.to}
                      className={`flex flex-col rounded-2xl p-4 ${item.tone}`}
                      initial={reduce ? false : { opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: i * 0.08 }}
                    >
                      <p className="font-bold text-leaf-900">{item.title}</p>
                      <p className="mt-1 flex-1 text-sm text-slate-700">{item.desc}</p>
                      <Link to={item.to} className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-white px-3 py-1.5 text-sm font-bold text-leaf-700 shadow-sm transition hover:bg-leaf-700 hover:text-white">
                        {item.btn} →
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </GlassCard>
            </Reveal>

            {/* Trend + advice */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              <Reveal className="xl:col-span-2">
                <GlassCard className="h-full bg-white/85">
                  <h2 className="text-2xl text-leaf-900">📈 {t("admin.trendTitle")}</h2>
                  <p className="mb-2 text-sm text-slate-600">{t("admin.trendHint")}</p>
                  <TrendChart points={data.trend.map((d) => ({ x: d.day, y: d.plans }))} format={(v) => t("admin.plansN", { n: n(v) })} labelOf={dayLabel} />
                </GlassCard>
              </Reveal>
              <Reveal delay={0.1}>
                <GlassCard className="h-full bg-white/85">
                  <h2 className="text-2xl text-leaf-900">📨 {t("admin.adviceTitle")}</h2>
                  <p className="mb-4 text-sm text-slate-600">{t("admin.adviceHint")}</p>
                  {[
                    { label: t("admin.advice.sent"), value: data.advice.sent, color: "#1F5F3B" },
                    { label: t("admin.advice.accepted"), value: data.advice.accepted, color: "#16A34A" },
                    { label: t("admin.advice.declined"), value: data.advice.declined, color: "#94A3B8" },
                  ].map((row, i) => (
                    <div key={row.label} className="mb-3">
                      <div className="mb-1 flex justify-between text-sm font-semibold text-slate-800"><span>{row.label}</span><span>{n(row.value)}</span></div>
                      <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: row.color }}
                          initial={reduce ? false : { width: 0 }}
                          whileInView={{ width: `${data.advice.sent ? (row.value / data.advice.sent) * 100 : 0}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.9, delay: 0.2 + i * 0.12, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                  ))}
                </GlassCard>
              </Reveal>
            </div>
          </>
        )}
      </AdminData>
    </AdminShell>
  );
}
