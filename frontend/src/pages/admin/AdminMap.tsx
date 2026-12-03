import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import AdminData from "../../components/admin/AdminData";
import AdminShell from "../../components/admin/AdminShell";
import BdMap from "../../components/charts/BdMap";
import HBarChart from "../../components/charts/HBarChart";
import RiskBadge from "../../components/officer/RiskBadge";
import CropIcon from "../../components/ui/CropIcon";
import EmptyState from "../../components/ui/EmptyState";
import GlassCard from "../../components/ui/GlassCard";
import Reveal from "../../components/ui/Reveal";
import { localDigits } from "../../utils/banglaDigits";

/** Admin page 2: where in the country — district map, crowded upazilas and divisions. */
export default function AdminMap() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const reduce = useReducedMotion();
  const n = (v: number | string) => localDigits(v, lang);
  const L = (bn: string, en: string) => (lang === "bn" ? bn : en);

  return (
    <AdminShell>
      <AdminData>
        {(data) => (
          <>
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1.1fr_1fr]">
              <Reveal>
                <GlassCard className="bg-white/85">
                  <h2 className="text-2xl text-leaf-900">🗺️ {t("admin.mapTitle")}</h2>
                  <p className="mb-3 text-sm text-slate-600">{t("admin.mapHint")}</p>
                  {data.map.length === 0 ? (
                    <EmptyState title={t("officer.noPlans")} />
                  ) : (
                    <BdMap
                      background={data.all_districts}
                      legend={{ high: t("admin.legend.high"), mid: t("admin.legend.mid"), low: t("admin.legend.low") }}
                      points={data.map.map((d) => ({
                        id: d.id,
                        lat: d.lat,
                        lng: d.lng,
                        risk: d.risk,
                        size: d.farmers,
                        label: L(d.name_bn, d.name_en),
                        detail: t("admin.mapDetail", { farmers: n(d.farmers), bigha: n(Math.round(d.bigha)), upazilas: n(d.upazilas) }),
                      }))}
                    />
                  )}
                </GlassCard>
              </Reveal>
              <div className="flex flex-col gap-6">
                <Reveal delay={0.1}>
                  <GlassCard className="bg-white/85">
                    <h2 className="text-2xl text-risk-high">🚨 {t("admin.hotTitle")}</h2>
                    <p className="mb-3 text-sm text-slate-600">{t("admin.hotHint")}</p>
                    {data.hotspots.length === 0 ? (
                      <EmptyState icon="🎉" title={t("admin.todo.noHot")} />
                    ) : (
                      <ul className="flex flex-col gap-2">
                        {data.hotspots.map((h, i) => (
                          <motion.li
                            key={`${h.upazila_id}-${h.crop_code}`}
                            className="flex items-center gap-3 rounded-xl bg-white p-3"
                            initial={reduce ? false : { opacity: 0, x: 16 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.35, delay: 0.15 + i * 0.05 }}
                          >
                            <CropIcon code={h.crop_code} size={32} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-bold text-leaf-900">
                                {L(h.upazila_bn, h.upazila_en)}, {L(h.district_bn, h.district_en)}
                              </p>
                              <p className="truncate text-sm text-slate-600">
                                {L(h.crop_bn, h.crop_en)} ·{" "}
                                {h.ratio !== null ? t("officer.ofDemand", { pct: n(Math.round(h.ratio * 100)) }) : t("officer.ofArea", { pct: n(Math.round(h.share * 100)) })} ·{" "}
                                {t("officer.cropLine", { bigha: n(h.planned_bigha), farmers: n(h.farmers) })}
                              </p>
                            </div>
                            <RiskBadge risk="high" />
                          </motion.li>
                        ))}
                      </ul>
                    )}
                  </GlassCard>
                </Reveal>
                <Reveal delay={0.15}>
                  <GlassCard className="bg-white/85">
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
                          color: d.hot_upazilas ? "#DC2626" : "#16A34A",
                          note: <span className="text-slate-500">· {t("admin.divNote", { up: n(d.upazilas), hot: n(d.hot_upazilas) })}</span>,
                        }))}
                      />
                    )}
                  </GlassCard>
                </Reveal>
              </div>
            </div>
          </>
        )}
      </AdminData>
    </AdminShell>
  );
}
