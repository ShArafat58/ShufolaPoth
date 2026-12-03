import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import AdminData from "../../components/admin/AdminData";
import AdminShell from "../../components/admin/AdminShell";
import DonutChart from "../../components/charts/DonutChart";
import HBarChart from "../../components/charts/HBarChart";
import CountUp from "../../components/ui/CountUp";
import CropIcon from "../../components/ui/CropIcon";
import EmptyState from "../../components/ui/EmptyState";
import GlassCard from "../../components/ui/GlassCard";
import Reveal from "../../components/ui/Reveal";
import { localDigits } from "../../utils/banglaDigits";
import { nameOf } from "../../utils/i18nName";

const RISK_COLOR = { low: "#16A34A", mid: "#CA8A04", high: "#DC2626", unknown: "#64748B" };
const SLICE = ["#1F5F3B", "#D4A017", "#DC2626", "#2563EB", "#7C3AED", "#0891B2", "#EA580C", "#65A30D"];

/** Admin page 3: what is planted — land per crop, share of land, and where the plans came from. */
export default function AdminCrops() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const reduce = useReducedMotion();
  const n = (v: number | string) => localDigits(v, lang);

  return (
    <AdminShell>
      <AdminData>
        {(data) => {
          const sources = (["self", "officer", "voice"] as const).map((s) => ({ key: s, value: data.by_source[s] ?? 0 }));
          const total = sources.reduce((a, s) => a + s.value, 0);
          return (
            <>
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.3fr_1fr]">
                <Reveal>
                  <GlassCard className="h-full bg-white/85">
                    <h2 className="text-2xl text-leaf-900">🌾 {t("admin.cropsTitle")}</h2>
                    <p className="mb-4 text-sm text-slate-600">{t("admin.cropsHint")}</p>
                    {data.crops.length === 0 ? (
                      <EmptyState title={t("officer.noPlans")} />
                    ) : (
                      <HBarChart
                        format={(v) => `${n(Math.round(v))} ${t("farmerResult.bigha")}`}
                        bars={data.crops.map((c) => ({
                          key: c.crop_code,
                          label: (
                            <span className="flex items-center gap-2">
                              <CropIcon code={c.crop_code} size={22} /> {nameOf(c, lang)}
                            </span>
                          ),
                          value: c.bigha,
                          color: c.hot_upazilas ? RISK_COLOR.high : RISK_COLOR[c.national_risk],
                          note: c.hot_upazilas ? <span className="text-risk-high">· 🚨{n(c.hot_upazilas)}</span> : undefined,
                        }))}
                      />
                    )}
                  </GlassCard>
                </Reveal>
                <div className="flex flex-col gap-6">
                  <Reveal delay={0.1}>
                    <GlassCard className="bg-white/85">
                      <h2 className="text-2xl text-leaf-900">🥧 {t("officer.shareTitle")}</h2>
                      <p className="mb-4 text-sm text-slate-600">{t("admin.shareHint")}</p>
                      {data.crops.length > 0 && (
                        <DonutChart
                          centerLabel={t("officer.totalBigha")}
                          format={(v) => n(Math.round(v))}
                          slices={data.crops.slice(0, 8).map((c, i) => ({ key: c.crop_code, label: nameOf(c, lang), value: c.bigha, color: SLICE[i] }))}
                        />
                      )}
                    </GlassCard>
                  </Reveal>
                  <Reveal delay={0.15}>
                    <GlassCard className="bg-white/85">
                      <h2 className="text-2xl text-leaf-900">🧭 {t("admin.sourceTitle")}</h2>
                      <p className="mb-4 text-sm text-slate-600">{t("admin.sourceHint")}</p>
                      <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                        {sources.map((s, i) => (
                          <motion.div
                            key={s.key}
                            className="rounded-2xl bg-white p-4"
                            initial={reduce ? false : { opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: i * 0.08 }}
                          >
                            <p className="text-sm font-semibold text-slate-700">{t(`officer.source.${s.key}`)}</p>
                            <p className="mt-1 text-3xl font-bold text-leaf-900">
                              <CountUp to={s.value} />
                            </p>
                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                              <motion.div
                                className="h-full rounded-full bg-leaf-600"
                                initial={reduce ? false : { width: 0 }}
                                whileInView={{ width: `${total ? (s.value / total) * 100 : 0}%` }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8, delay: 0.2 + i * 0.1 }}
                              />
                            </div>
                            <p className="mt-1 text-xs text-slate-500">{total ? t("admin.sourcePct", { pct: n(Math.round((s.value / total) * 100)) }) : ""}</p>
                          </motion.div>
                        ))}
                      </div>
                    </GlassCard>
                  </Reveal>
                </div>
              </div>
            </>
          );
        }}
      </AdminData>
    </AdminShell>
  );
}
