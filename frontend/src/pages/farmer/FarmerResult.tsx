import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useNavigate } from "react-router-dom";
import CrowdGauge from "../../components/charts/CrowdGauge";
import AiAdviceCard from "../../components/farmer/AiAdviceCard";
import AppHeader from "../../components/layout/AppHeader";
import ResponsiveBackground from "../../components/layout/ResponsiveBackground";
import Button from "../../components/ui/Button";
import CropIcon from "../../components/ui/CropIcon";
import EmptyState from "../../components/ui/EmptyState";
import GlassCard from "../../components/ui/GlassCard";
import Loader from "../../components/ui/Loader";
import Reveal from "../../components/ui/Reveal";
import { getFarmerSummary } from "../../services/farmers";
import type { CropCrowd, FarmerSummary, Risk } from "../../types";
import { apiErrorMessage } from "../../utils/apiError";
import { localDigits } from "../../utils/banglaDigits";
import { clearFarmerId, getSavedFarmerId } from "../../utils/farmerStorage";
import { nameOf } from "../../utils/i18nName";

const RISK_BAR: Record<Risk, string> = { low: "bg-risk-low", mid: "bg-risk-mid", high: "bg-risk-high", unknown: "bg-slate-400" };

export default function FarmerResult() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const farmerId = getSavedFarmerId();
  const [data, setData] = useState<FarmerSummary | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    if (!farmerId) return;
    setError("");
    getFarmerSummary(farmerId)
      .then(setData)
      .catch((e) => setError(apiErrorMessage(e, t)));
  }, [farmerId, t]);

  useEffect(load, [load]);

  if (!farmerId) return <Navigate to="/farmer" replace />;

  const lang = i18n.language;
  const n = (v: number | string) => localDigits(v, lang);
  const cropName = (c: { name_bn: string; name_en: string }) => nameOf(c, lang);

  function newPlan() {
    clearFarmerId();
    navigate("/farmer");
  }

  const headerActions = (
    <Button variant="secondary" className="min-h-[40px] px-3 text-sm" onClick={newPlan}>
      ＋ {t("farmerResult.newPlan")}
    </Button>
  );

  return (
    <>
      <ResponsiveBackground image="farmerApp" overlay="none" />
      <AppHeader actions={headerActions} />
      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8">
        {error ? (
          <GlassCard className="bg-white/80 text-center">
            <p role="alert" className="mb-4 text-risk-high">{error}</p>
            <div className="flex justify-center gap-3">
              <Button onClick={load}>{t("common.retry")}</Button>
              <Button variant="secondary" onClick={newPlan}>{t("farmerResult.newPlan")}</Button>
            </div>
          </GlassCard>
        ) : !data ? (
          <div className="flex justify-center py-24">
            <GlassCard className="bg-white/70"><Loader size="lg" label={t("common.loading")} /></GlassCard>
          </div>
        ) : (
          <ResultBody data={data} n={n} cropName={cropName} farmerId={farmerId} />
        )}
        <p className="text-center text-sm text-white drop-shadow">
          {t("farmerResult.demoNote")} · <Link to="/" className="underline">{t("farmerResult.home")}</Link>
        </p>
      </main>
    </>
  );
}

function ResultBody({
  data,
  n,
  cropName,
  farmerId,
}: {
  farmerId: string;
  data: FarmerSummary;
  n: (v: number | string) => string;
  cropName: (c: { name_bn: string; name_en: string }) => string;
}) {
  const { t, i18n } = useTranslation();
  const { farmer, plan, crowd } = data;
  const lang = i18n.language;
  const planCrop = lang === "bn" ? plan.crop_name_bn : plan.crop_name_en;
  const place = `${nameOf(farmer.upazila, lang)}, ${nameOf(farmer.district, lang)}`;
  const pct = (x: number) => n(Math.round(x * 100));

  const basisText = !crowd
    ? t("farmerResult.basis.national", { crop: planCrop })
    : crowd.basis === "demand" && crowd.ratio !== null
      ? t("farmerResult.basis.demand", { crop: planCrop, pct: pct(crowd.ratio) })
      : crowd.basis === "share"
        ? t("farmerResult.basis.share", { crop: planCrop, pct: pct(crowd.share) })
        : t("farmerResult.basis.national", { crop: planCrop });
  const reasonOf = (c: CropCrowd) => (lang === "bn" ? c.national.reason_bn : c.national.reason_en);
  const upazilaFarmers = data.upazila_crops.reduce((sum, c) => sum + c.farmers, 0);

  const maxBigha = Math.max(1, ...data.upazila_crops.map((c) => c.planned_bigha));

  return (
    <>
      <Reveal>
        <GlassCard className="bg-white/75">
          <p className="text-sm font-semibold text-leaf-700">📍 {place}</p>
          <h1 className="mt-1 text-3xl text-leaf-900 md:text-4xl">{t("farmerResult.greeting", { name: farmer.name })}</h1>
          <p className="mt-2 text-lg text-slate-700">
            {t("farmerResult.yourPlan")}: <strong className="inline-flex items-center gap-1"><CropIcon code={plan.crop} size={28} /> {t("farmerResult.planLine", { area: n(plan.area_bigha), crop: planCrop, season: t(`season.${plan.season}`) })}</strong>
          </p>
        </GlassCard>
      </Reveal>

      <div className="grid gap-6 md:grid-cols-2">
        <Reveal delay={0.1}>
          <GlassCard className="flex h-full flex-col items-center gap-3 bg-white/75 text-center">
            <h2 className="text-2xl text-leaf-900">{t("farmerResult.meterTitle")}</h2>
            <CrowdGauge ratio={crowd?.ratio ?? null} risk={crowd?.risk ?? "unknown"} label={t(`risk.${crowd?.risk ?? "unknown"}`)} />
            <p className="text-lg font-semibold text-slate-800">{basisText}</p>
            {data.demo_area && (
              <p className="rounded-full border border-gold-300 bg-gold-100 px-3 py-1 text-xs font-semibold text-gold-700">
                🧪 {t("farmerResult.demoArea")}
              </p>
            )}
            {crowd && crowd.farmers > 0 && (
              <p className="text-sm text-slate-600">
                {t("farmerResult.farmersCount", { n: n(crowd.farmers), bigha: n(crowd.planned_bigha), crop: planCrop })}
              </p>
            )}
            {crowd && reasonOf(crowd) && (
              <div className="w-full rounded-xl border border-leaf-100 bg-leaf-50/90 p-3 text-left">
                <p className="text-xs font-bold uppercase tracking-wide text-leaf-700">{t("farmerResult.countryTitle")}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-800">{reasonOf(crowd)}</p>
                {crowd.national.url && (
                  <a href={crowd.national.url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs font-semibold text-leaf-700 underline underline-offset-2 hover:text-leaf-900">
                    {t("farmerResult.source", { source: crowd.national.source })} ↗
                  </a>
                )}
              </div>
            )}
          </GlassCard>
        </Reveal>

        <Reveal delay={0.2}>
          <GlassCard className="h-full bg-white/75">
            <h2 className="mb-4 text-2xl text-leaf-900">{t("farmerResult.altTitle")}</h2>
            {data.alternatives.length === 0 ? (
              <p className="text-slate-700">{t("farmerResult.altNone")}</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {data.alternatives.map((alt: CropCrowd, i) => (
                  <motion.li
                    key={alt.crop_code}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.12 }}
                    className="flex items-center gap-3 rounded-xl border border-leaf-100 bg-white/90 p-3"
                  >
                    <CropIcon code={alt.crop_code} size={44} />
                    <div className="flex-1">
                      <p className="font-bold text-leaf-900">{cropName(alt)}</p>
                      {alt.room_bigha !== null && alt.room_bigha > 0 ? (
                        <p className="text-sm text-slate-600">{t("farmerResult.altRoom", { n: n(Math.round(alt.room_bigha)) })}</p>
                      ) : (
                        reasonOf(alt) && <p className="line-clamp-2 text-sm text-slate-600">{reasonOf(alt)}</p>
                      )}
                    </div>
                    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold text-white ${RISK_BAR[alt.risk]}`}>{t(`riskShort.${alt.risk}`)}</span>
                  </motion.li>
                ))}
              </ul>
            )}
          </GlassCard>
        </Reveal>
      </div>

      <Reveal>
        <AiAdviceCard farmerId={farmerId} />
      </Reveal>

      {data.upazila_crops.length > 0 && (
        <Reveal>
          <GlassCard className="bg-white/75">
            <h2 className="mb-4 text-2xl text-leaf-900">{t("farmerResult.areaTitle")}</h2>
            {upazilaFarmers <= 1 && <p className="mb-4 rounded-xl bg-gold-100/80 p-3 text-sm font-semibold text-gold-700">🌱 {t("farmerResult.firstFarmer")}</p>}
            <ul className="flex flex-col gap-3">
              {data.upazila_crops.map((c) => (
                <li key={c.crop_code} className="grid grid-cols-[7rem_1fr_auto] items-center gap-3 sm:grid-cols-[10rem_1fr_auto]">
                  <span className="flex items-center gap-2 truncate font-semibold text-slate-800"><CropIcon code={c.crop_code} size={26} /> {cropName(c)}</span>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                    <motion.div
                      className={`h-full rounded-full ${RISK_BAR[c.risk]}`}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(c.planned_bigha / maxBigha) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                  <span className="text-sm text-slate-700">{n(c.planned_bigha)} {t("farmerResult.bigha")}</span>
                </li>
              ))}
            </ul>
          </GlassCard>
        </Reveal>
      )}

      <Reveal>
        <GlassCard className="bg-white/75">
          <h2 className="mb-4 text-2xl text-leaf-900">{t("farmerResult.advTitle")}</h2>
          {data.advisories.length === 0 ? (
            <EmptyState icon="📩" title={t("farmerResult.advEmpty")} description={t("farmerResult.advEmptyDesc")} />
          ) : (
            <ul className="flex flex-col gap-3">
              {data.advisories.map((a) => (
                <li key={a.id} className="rounded-xl border border-leaf-100 bg-white/90 p-4 text-slate-800">
                  {lang === "bn" ? a.reason_bn : a.reason_en || a.reason_bn}
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </Reveal>
    </>
  );
}
