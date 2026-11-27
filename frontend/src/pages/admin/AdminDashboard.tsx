import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { adminTabs } from "../../components/admin/adminTabs";
import BdMap from "../../components/charts/BdMap";
import DonutChart from "../../components/charts/DonutChart";
import HBarChart from "../../components/charts/HBarChart";
import TrendChart from "../../components/charts/TrendChart";
import DashboardLayout from "../../components/layout/DashboardLayout";
import RiskBadge from "../../components/officer/RiskBadge";
import Button from "../../components/ui/Button";
import CountUp from "../../components/ui/CountUp";
import CropIcon from "../../components/ui/CropIcon";
import EmptyState from "../../components/ui/EmptyState";
import GlassCard from "../../components/ui/GlassCard";
import Loader from "../../components/ui/Loader";
import Reveal from "../../components/ui/Reveal";
import { getAdminOverview } from "../../services/admin";
import type { AdminOverview } from "../../types";
import { apiErrorMessage } from "../../utils/apiError";
import { localDigits } from "../../utils/banglaDigits";
import { nameOf } from "../../utils/i18nName";

const RISK_COLOR = { low: "#16A34A", mid: "#CA8A04", high: "#DC2626", unknown: "#64748B" };

/** National picture for the admin: what is crowded where, who is working, and what to do next. */
export default function AdminDashboard() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const n = (v: number | string) => localDigits(v, lang);
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    getAdminOverview().then(setData).catch((e) => setError(apiErrorMessage(e, t)));
  }, [t]);
  useEffect(load, [load]);

  const L = (bn: string, en: string) => (lang === "bn" ? bn : en);
  const dayLabel = (iso: string) => new Date(iso).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short" });

  return (
    <DashboardLayout tabs={adminTabs(t)} image="admin">
      <Reveal>
        <GlassCard className="bg-white/75">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-leaf-700">📍 {t("admin.country")}</p>
              <h1 className="mt-1 text-3xl text-leaf-900 md:text-4xl">{t("admin.title")}</h1>
              {data && <p className="mt-1 text-slate-700">{t("admin.seasonLine", { season: t(`season.${data.season}`), year: n(data.year) })}</p>}
            </div>
            <span className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-br from-leaf-700 to-leaf-900 px-5 py-3 text-xl font-bold text-white shadow-lg md:text-2xl">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" fill="#D4A017" stroke="#F2D27A" />
                <path d="M8.5 12l2.5 2.5 4.5-5" stroke="#0F2E1D" strokeWidth="2.4" />
              </svg>
              {t("admin.badge")}
            </span>
          </div>
        </GlassCard>
      </Reveal>

      {error ? (
        <GlassCard className="bg-white/80 text-center">
          <p role="alert" className="mb-4 text-risk-high">{error}</p>
          <Button onClick={load}>{t("common.retry")}</Button>
        </GlassCard>
      ) : !data ? (
        <div className="flex justify-center py-16"><GlassCard className="bg-white/70"><Loader size="lg" label={t("common.loading")} /></GlassCard></div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {[
              { icon: "👨‍🌾", label: t("admin.kpi.farmers"), value: data.totals.farmers },
              { icon: "🌾", label: t("admin.kpi.bigha"), value: Math.round(data.totals.bigha) },
              { icon: "📍", label: t("admin.kpi.upazilas"), value: data.totals.upazilas },
              { icon: "👨‍💼", label: t("admin.kpi.officers"), value: data.totals.officers },
              { icon: "🚨", label: t("admin.kpi.hot"), value: data.totals.hot_upazilas, alert: data.totals.hot_upazilas > 0 },
              { icon: "📨", label: t("admin.kpi.messages"), value: data.advice.sent },
            ].map((k, i) => (
              <Reveal key={k.label} delay={i * 0.05}>
                <GlassCard className={`h-full ${k.alert ? "border-risk-high/60 bg-red-50/85" : "bg-white/75"}`}>
                  <p className="text-2xl" aria-hidden="true">{k.icon}</p>
                  <p className={`mt-1 text-3xl font-bold ${k.alert ? "text-risk-high" : "text-leaf-900"}`}><CountUp to={k.value} /></p>
                  <p className="text-sm font-semibold text-slate-700">{k.label}</p>
                </GlassCard>
              </Reveal>
            ))}
          </div>

          {/* To-do */}
          <Reveal>
            <GlassCard className="bg-white/80">
              <h2 className="text-2xl text-leaf-900">✅ {t("admin.todoTitle")}</h2>
              <ul className="mt-3 grid gap-3 md:grid-cols-3">
                <li className={`rounded-2xl p-4 ${data.totals.hot_upazilas ? "bg-red-50" : "bg-leaf-50"}`}>
                  <p className="font-bold text-leaf-900">{data.totals.hot_upazilas ? `🚨 ${t("admin.todo.hot", { n: n(data.totals.hot_upazilas) })}` : `🎉 ${t("admin.todo.noHot")}`}</p>
                  <p className="mt-1 text-sm text-slate-700">{t("admin.todo.hotDesc")}</p>
                </li>
                <li className={`rounded-2xl p-4 ${data.active_without_demand ? "bg-gold-100/70" : "bg-leaf-50"}`}>
                  <p className="font-bold text-leaf-900">📏 {t("admin.todo.demand", { n: n(data.active_without_demand) })}</p>
                  <p className="mt-1 text-sm text-slate-700">{t("admin.todo.demandDesc")}</p>
                  <Link to="/admin/demand" className="mt-2 inline-block text-sm font-bold text-leaf-700 underline underline-offset-2">{t("admin.todo.demandBtn")} →</Link>
                </li>
                <li className={`rounded-2xl p-4 ${data.idle_officers ? "bg-gold-100/70" : "bg-leaf-50"}`}>
                  <p className="font-bold text-leaf-900">👨‍💼 {t("admin.todo.idle", { n: n(data.idle_officers) })}</p>
                  <p className="mt-1 text-sm text-slate-700">{t("admin.todo.idleDesc")}</p>
                  <Link to="/admin/officers" className="mt-2 inline-block text-sm font-bold text-leaf-700 underline underline-offset-2">{t("admin.todo.idleBtn")} →</Link>
                </li>
              </ul>
            </GlassCard>
          </Reveal>

          {/* Map + hotspots */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.1fr_1fr]">
            <Reveal>
              <GlassCard className="bg-white/80">
                <h2 className="text-2xl text-leaf-900">🗺️ {t("admin.mapTitle")}</h2>
                <p className="mb-3 text-sm text-slate-600">{t("admin.mapHint")}</p>
                {data.map.length === 0 ? (
                  <EmptyState title={t("officer.noPlans")} />
                ) : (
                  <BdMap
                    background={data.all_districts}
                    legend={{ high: t("admin.legend.high"), mid: t("admin.legend.mid"), low: t("admin.legend.low") }}
                    points={data.map.map((d) => ({
                      id: d.id, lat: d.lat, lng: d.lng, risk: d.risk, size: d.farmers,
                      label: L(d.name_bn, d.name_en),
                      detail: t("admin.mapDetail", { farmers: n(d.farmers), bigha: n(Math.round(d.bigha)), upazilas: n(d.upazilas) }),
                    }))}
                  />
                )}
              </GlassCard>
            </Reveal>
            <Reveal delay={0.1}>
              <GlassCard className="bg-white/80">
                <h2 className="text-2xl text-risk-high">🚨 {t("admin.hotTitle")}</h2>
                <p className="mb-3 text-sm text-slate-600">{t("admin.hotHint")}</p>
                {data.hotspots.length === 0 ? (
                  <EmptyState icon="🎉" title={t("admin.todo.noHot")} />
                ) : (
                  <ul className="flex flex-col gap-2">
                    {data.hotspots.map((h) => (
                      <li key={`${h.upazila_id}-${h.crop_code}`} className="flex items-center gap-3 rounded-xl bg-white p-3">
                        <CropIcon code={h.crop_code} size={32} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold text-leaf-900">{L(h.upazila_bn, h.upazila_en)}, {L(h.district_bn, h.district_en)}</p>
                          <p className="truncate text-sm text-slate-600">
                            {L(h.crop_bn, h.crop_en)} · {h.ratio !== null ? t("officer.ofDemand", { pct: n(Math.round(h.ratio * 100)) }) : t("officer.ofArea", { pct: n(Math.round(h.share * 100)) })} · {t("officer.cropLine", { bigha: n(h.planned_bigha), farmers: n(h.farmers) })}
                          </p>
                        </div>
                        <RiskBadge risk="high" />
                      </li>
                    ))}
                  </ul>
                )}
              </GlassCard>
            </Reveal>
          </div>

          {/* Crops + land share */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.3fr_1fr]">
            <Reveal>
              <GlassCard className="h-full bg-white/80">
                <h2 className="text-2xl text-leaf-900">🌾 {t("admin.cropsTitle")}</h2>
                <p className="mb-4 text-sm text-slate-600">{t("admin.cropsHint")}</p>
                {data.crops.length === 0 ? (
                  <EmptyState title={t("officer.noPlans")} />
                ) : (
                  <HBarChart
                    format={(v) => `${n(Math.round(v))} ${t("farmerResult.bigha")}`}
                    bars={data.crops.map((c) => ({
                      key: c.crop_code,
                      label: <span className="flex items-center gap-2"><CropIcon code={c.crop_code} size={22} /> {nameOf(c, lang)}</span>,
                      value: c.bigha,
                      color: c.hot_upazilas ? RISK_COLOR.high : RISK_COLOR[c.national_risk],
                      note: c.hot_upazilas ? <span className="text-risk-high">· 🚨{n(c.hot_upazilas)}</span> : undefined,
                    }))}
                  />
                )}
              </GlassCard>
            </Reveal>
            <Reveal delay={0.1}>
              <GlassCard className="h-full bg-white/80">
                <h2 className="text-2xl text-leaf-900">🥧 {t("officer.shareTitle")}</h2>
                <p className="mb-4 text-sm text-slate-600">{t("admin.shareHint")}</p>
                {data.crops.length > 0 && (
                  <DonutChart
                    centerLabel={t("officer.totalBigha")}
                    format={(v) => n(Math.round(v))}
                    slices={data.crops.slice(0, 8).map((c, i) => ({
                      key: c.crop_code, label: nameOf(c, lang), value: c.bigha,
                      color: ["#1F5F3B", "#D4A017", "#DC2626", "#2563EB", "#7C3AED", "#0891B2", "#EA580C", "#65A30D"][i],
                    }))}
                  />
                )}
              </GlassCard>
            </Reveal>
          </div>

          {/* Trend + divisions + advice */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Reveal className="lg:col-span-2">
              <GlassCard className="h-full bg-white/80">
                <h2 className="text-2xl text-leaf-900">📈 {t("admin.trendTitle")}</h2>
                <p className="mb-2 text-sm text-slate-600">{t("admin.trendHint")}</p>
                <TrendChart points={data.trend.map((d) => ({ x: d.day, y: d.plans }))} format={(v) => t("admin.plansN", { n: n(v) })} labelOf={dayLabel} />
              </GlassCard>
            </Reveal>
            <Reveal delay={0.1}>
              <GlassCard className="h-full bg-white/80">
                <h2 className="text-2xl text-leaf-900">📨 {t("admin.adviceTitle")}</h2>
                <p className="mb-4 text-sm text-slate-600">{t("admin.adviceHint")}</p>
                {[
                  { label: t("admin.advice.sent"), value: data.advice.sent, color: "#1F5F3B" },
                  { label: t("admin.advice.accepted"), value: data.advice.accepted, color: "#16A34A" },
                  { label: t("admin.advice.declined"), value: data.advice.declined, color: "#94A3B8" },
                ].map((row) => (
                  <div key={row.label} className="mb-3">
                    <div className="mb-1 flex justify-between text-sm font-semibold text-slate-800"><span>{row.label}</span><span>{n(row.value)}</span></div>
                    <div className="h-3 rounded-full bg-slate-200">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${data.advice.sent ? (row.value / data.advice.sent) * 100 : 0}%`, backgroundColor: row.color }} />
                    </div>
                  </div>
                ))}
                <p className="mt-2 text-sm text-slate-700">
                  {t("admin.sources")}: {(["self", "officer", "voice"] as const).map((s) => `${t(`officer.source.${s}`)} ${n(data.by_source[s] ?? 0)}`).join(" · ")}
                </p>
              </GlassCard>
            </Reveal>
          </div>

          <Reveal>
            <GlassCard className="bg-white/80">
              <h2 className="text-2xl text-leaf-900">🏛️ {t("admin.divTitle")}</h2>
              <p className="mb-4 text-sm text-slate-600">{t("admin.divHint")}</p>
              {data.divisions.length === 0 ? (
                <EmptyState title={t("officer.noPlans")} />
              ) : (
                <HBarChart
                  format={(v) => t("admin.farmersN", { n: n(v) })}
                  bars={data.divisions.map((d) => ({
                    key: d.name_en,
                    label: L(d.name_bn, d.name_en),
                    value: d.farmers,
                    color: d.hot_upazilas ? RISK_COLOR.high : RISK_COLOR.low,
                    note: <span className="text-slate-500">· {t("admin.divNote", { up: n(d.upazilas), hot: n(d.hot_upazilas) })}</span>,
                  }))}
                />
              )}
            </GlassCard>
          </Reveal>
        </>
      )}
    </DashboardLayout>
  );
}
