import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import DonutChart from "../../components/charts/DonutChart";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { officerTabs } from "../../components/officer/officerTabs";
import RiskBadge from "../../components/officer/RiskBadge";
import StarterPanel from "../../components/officer/StarterPanel";
import Button from "../../components/ui/Button";
import CountUp from "../../components/ui/CountUp";
import CropIcon from "../../components/ui/CropIcon";
import EmptyState from "../../components/ui/EmptyState";
import GlassCard from "../../components/ui/GlassCard";
import Loader from "../../components/ui/Loader";
import Reveal from "../../components/ui/Reveal";
import { useAuth } from "../../context/AuthContext";
import { getOfficerDashboard, sampleData } from "../../services/officer";
import type { CropCrowd, OfficerDashboardData } from "../../types";
import { apiErrorMessage } from "../../utils/apiError";
import { localDigits } from "../../utils/banglaDigits";
import { nameOf } from "../../utils/i18nName";

const PALETTE = ["#1F5F3B", "#D4A017", "#DC2626", "#2563EB", "#7C3AED", "#0891B2", "#EA580C", "#65A30D", "#DB2777", "#475569"];

const BAR: Record<string, string> = { low: "bg-risk-low", mid: "bg-risk-mid", high: "bg-risk-high", unknown: "bg-slate-400" };

function greetingKey(): string {
  const h = new Date().getHours();
  return h < 12 ? "officer.morning" : h < 17 ? "officer.afternoon" : "officer.evening";
}

/** One crop row: planned vs demand (or share), with a line at 100% of demand. */
function CropRow({ crop, index }: { crop: CropCrowd; index: number }) {
  const { t, i18n } = useTranslation();
  const n = (v: number | string) => localDigits(v, i18n.language);
  const pct = crop.ratio !== null ? crop.ratio * 100 : crop.share * 100;
  const width = Math.min(100, (pct / 200) * 100); // the bar shows 0-200%
  return (
    <li className="grid grid-cols-[auto_1fr] items-center gap-3">
      <CropIcon code={crop.crop_code} size={36} />
      <div>
        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-bold text-leaf-900">{nameOf(crop, i18n.language)}</span>
          <span className="text-sm text-slate-700">
            {t("officer.cropLine", { bigha: n(crop.planned_bigha), farmers: n(crop.farmers) })}
            {" · "}
            <strong>{crop.ratio !== null ? t("officer.ofDemand", { pct: n(Math.round(pct)) }) : t("officer.ofArea", { pct: n(Math.round(pct)) })}</strong>
          </span>
        </div>
        <div className="relative h-3.5 rounded-full bg-slate-200/80">
          <motion.div
            className={`h-full rounded-full ${BAR[crop.risk]}`}
            initial={{ width: 0 }}
            whileInView={{ width: `${width}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: index * 0.08, ease: "easeOut" }}
          />
          {crop.ratio !== null && (
            <span className="absolute -top-1 left-1/2 w-0.5 -translate-x-1/2 rounded bg-leaf-900" style={{ height: "1.4rem" }} title={t("officer.demandLine")} />
          )}
        </div>
      </div>
    </li>
  );
}

export default function OfficerDashboard() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [data, setData] = useState<OfficerDashboardData | null>(null);
  const [error, setError] = useState("");
  const lang = i18n.language;
  const n = (v: number | string) => localDigits(v, lang);

  const load = useCallback(() => {
    setError("");
    getOfficerDashboard()
      .then(setData)
      .catch((e) => setError(apiErrorMessage(e, t)));
  }, [t]);
  useEffect(load, [load]);

  const place = user?.upazila ? `${nameOf(user.upazila, lang)}, ${nameOf(user.upazila.district, lang)}` : "";

  return (
    <DashboardLayout tabs={officerTabs(t)} image="officerApp">
      <Reveal>
        <GlassCard className="bg-white/75">
          <p className="text-sm font-semibold text-leaf-700">📍 {place}</p>
          <h1 className="mt-1 text-3xl text-leaf-900 md:text-4xl">{t(greetingKey(), { name: user?.full_name ?? "" })}</h1>
          {data && (
            <p className="mt-1 text-slate-700">
              {t("officer.seasonLine", { season: t(`season.${data.season}`), year: n(data.year) })}
            </p>
          )}
          {data?.demo_area && (
            <p className="mt-3 inline-block rounded-full border border-gold-300 bg-gold-100 px-3 py-1 text-xs font-semibold text-gold-700">🧪 {t("farmerResult.demoArea")}</p>
          )}
        </GlassCard>
      </Reveal>

      {error ? (
        <GlassCard className="bg-white/80 text-center">
          <p role="alert" className="mb-4 text-risk-high">{error}</p>
          <Button onClick={load}>{t("common.retry")}</Button>
        </GlassCard>
      ) : !data ? (
        <div className="flex justify-center py-16">
          <GlassCard className="bg-white/70"><Loader size="lg" label={t("common.loading")} /></GlassCard>
        </div>
      ) : (
        <>
          {data.sample_count > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-gold-300 bg-gold-100/90 p-4">
              <p className="font-semibold text-gold-700">🧪 {t("starter.sampleOn", { n: n(data.sample_count) })}</p>
              <Button variant="secondary" className="min-h-[40px] text-sm" onClick={() => sampleData("remove").then(load)}>
                {t("starter.sampleRemove")}
              </Button>
            </div>
          )}
          {data.totals.plans === 0 && <StarterPanel onChanged={load} />}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { icon: "👨‍🌾", label: t("officer.stat.farmers"), value: data.totals.farmers },
              { icon: "🌾", label: t("officer.stat.bigha"), value: Math.round(data.totals.bigha) },
              { icon: "🧺", label: t("officer.stat.crops"), value: data.totals.crops },
              { icon: "⚠️", label: t("officer.stat.highRisk"), value: data.totals.high_risk, alert: data.totals.high_risk > 0 },
            ].map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08}>
                <GlassCard className={`h-full ${s.alert ? "border-risk-high/60 bg-red-50/85" : "bg-white/75"}`}>
                  <p className="text-2xl" aria-hidden="true">{s.icon}</p>
                  <p className={`mt-1 text-4xl font-bold ${s.alert ? "text-risk-high" : "text-leaf-900"}`}>
                    <CountUp to={s.value} />
                  </p>
                  <p className="text-sm font-semibold text-slate-700">{s.label}</p>
                </GlassCard>
              </Reveal>
            ))}
          </div>

          {data.alerts.length > 0 && (
            <Reveal>
              <GlassCard className="border-risk-high/50 bg-red-50/85">
                <h2 className="text-2xl text-risk-high">🚨 {t("officer.alertTitle")}</h2>
                <ul className="mt-3 flex flex-col gap-2">
                  {data.alerts.map((c) => (
                    <li key={c.crop_code} className="flex items-start gap-3 rounded-xl bg-white/90 p-3">
                      <CropIcon code={c.crop_code} size={36} />
                      <p className="text-slate-800">
                        {c.ratio !== null
                          ? t("officer.alertDemand", { crop: nameOf(c, lang), pct: n(Math.round(c.ratio * 100)), bigha: n(c.planned_bigha) })
                          : t("officer.alertShare", { crop: nameOf(c, lang), pct: n(Math.round(c.share * 100)) })}
                      </p>
                    </li>
                  ))}
                </ul>
                {data.safe.length > 0 && (
                  <p className="mt-3 text-sm font-semibold text-leaf-800">
                    {t("officer.safeHint", { crops: data.safe.map((c) => nameOf(c, lang)).join(", ") })}
                  </p>
                )}
                <Link to="/officer/advice" className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-risk-high px-5 font-bold text-white shadow-sm transition hover:bg-red-700">
                  📨 {t("officer.toBalance")}
                </Link>
              </GlassCard>
            </Reveal>
          )}

          <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
            <Reveal>
              <GlassCard className="h-full bg-white/75">
                <h2 className="text-2xl text-leaf-900">{t("officer.cropsTitle")}</h2>
                <p className="mb-4 text-sm text-slate-600">{t("officer.cropsHint")}</p>
                {data.crops.length === 0 ? (
                  <EmptyState title={t("officer.noPlans")} description={t("officer.noPlansDesc")} />
                ) : (
                  <ul className="flex flex-col gap-4">
                    {data.crops.map((c, i) => <CropRow key={c.crop_code} crop={c} index={i} />)}
                  </ul>
                )}
              </GlassCard>
            </Reveal>

            <Reveal delay={0.1}>
              <GlassCard className="h-full bg-white/75">
                <h2 className="text-2xl text-leaf-900">{t("officer.shareTitle")}</h2>
                <p className="mb-4 text-sm text-slate-600">{t("officer.shareHint")}</p>
                {data.crops.length === 0 ? (
                  <EmptyState title={t("officer.noPlans")} />
                ) : (
                  <DonutChart
                    centerLabel={t("officer.totalBigha")}
                    format={(v) => `${n(Math.round(v * 10) / 10)}`}
                    slices={[...data.crops]
                      .sort((a, b) => b.planned_bigha - a.planned_bigha)
                      .map((c, i) => ({ key: c.crop_code, label: nameOf(c, lang), value: c.planned_bigha, color: PALETTE[i % PALETTE.length] }))}
                  />
                )}
              </GlassCard>
            </Reveal>
          </div>

          <div className="grid gap-6">
            <Reveal delay={0.1}>
              <GlassCard className="h-full bg-white/75">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-2xl text-leaf-900">{t("officer.recentTitle")}</h2>
                  <Link to="/officer/farmers" className="text-sm font-bold text-leaf-700 underline underline-offset-2">{t("officer.seeAll")}</Link>
                </div>
                {data.recent.length === 0 ? (
                  <EmptyState title={t("officer.noPlans")} />
                ) : (
                  <ul className="grid gap-2 md:grid-cols-2">
                    {data.recent.map((r) => (
                      <li key={`${r.farmer_id}-${r.crop}`} className="flex items-center gap-3 rounded-xl bg-white/90 p-3">
                        <CropIcon code={r.crop} size={32} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold text-leaf-900">{r.name}</p>
                          <p className="truncate text-sm text-slate-600">
                            {n(r.area_bigha)} {t("farmerResult.bigha")} {lang === "bn" ? r.crop_name_bn : r.crop_name_en}
                            {r.village && ` · ${r.village}`}
                          </p>
                        </div>
                        <RiskBadge risk={r.risk} />
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                  {(["self", "officer", "voice"] as const).map((s) => (
                    <span key={s} className="rounded-full bg-leaf-50 px-3 py-1 text-leaf-800">
                      {t(`officer.source.${s}`)}: {n(data.by_source[s] ?? 0)}
                    </span>
                  ))}
                </div>
              </GlassCard>
            </Reveal>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
