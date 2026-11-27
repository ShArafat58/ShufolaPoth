import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { officerTabs } from "../../components/officer/officerTabs";
import RiskBadge from "../../components/officer/RiskBadge";
import Button from "../../components/ui/Button";
import CropIcon from "../../components/ui/CropIcon";
import EmptyState from "../../components/ui/EmptyState";
import GlassCard from "../../components/ui/GlassCard";
import Input from "../../components/ui/Input";
import Loader from "../../components/ui/Loader";
import Select from "../../components/ui/Select";
import { getOfficerFarmers } from "../../services/officer";
import type { OfficerFarmersData } from "../../types";
import { apiErrorMessage } from "../../utils/apiError";
import { localDigits } from "../../utils/banglaDigits";

/** Farmers of the officer's upazila this season, with search and filters. */
export default function Farmers() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const n = (v: number | string) => localDigits(v, lang);
  const [q, setQ] = useState("");
  const [crop, setCrop] = useState("");
  const [risk, setRisk] = useState("");
  const [village, setVillage] = useState("");
  const [all, setAll] = useState<OfficerFarmersData | null>(null);
  const [data, setData] = useState<OfficerFarmersData | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  // Full list once, for the crop filter options.
  useEffect(() => {
    getOfficerFarmers({}).then(setAll).catch(() => undefined);
  }, []);

  useEffect(() => {
    setError("");
    const timer = window.setTimeout(() => {
      getOfficerFarmers({ q: q.trim() || undefined, crop: crop || undefined, risk: risk || undefined, village: village || undefined })
        .then(setData)
        .catch((e) => setError(apiErrorMessage(e, t)));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [q, crop, risk, village, reload, t]);

  const cropOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const r of all?.results ?? []) seen.set(r.crop, lang === "bn" ? r.crop_name_bn : r.crop_name_en);
    return [...seen].map(([value, label]) => ({ value, label }));
  }, [all, lang]);

  const dateOf = (iso: string) => new Date(iso).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short" });

  return (
    <DashboardLayout tabs={officerTabs(t)} image="officerApp">
      <GlassCard className="bg-white/75">
        <h1 className="text-3xl text-leaf-900">{t("officer.farmersTitle")}</h1>
        <p className="text-slate-700">{t("officer.farmersSubtitle")}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input label={t("officer.search")} placeholder={t("officer.searchPh")} value={q} onChange={(e) => setQ(e.target.value)} type="search" />
          <Select
            label={t("officer.villageFilter")}
            placeholder={t("officer.allVillages")}
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            options={(all?.villages ?? []).map((v) => ({ value: v, label: v }))}
          />
          <Select label={t("officer.cropFilter")} placeholder={t("officer.allCrops")} value={crop} onChange={(e) => setCrop(e.target.value)} options={cropOptions} />
          <Select
            label={t("officer.riskFilter")}
            placeholder={t("officer.allRisks")}
            value={risk}
            onChange={(e) => setRisk(e.target.value)}
            options={(["high", "mid", "low"] as const).map((r) => ({ value: r, label: t(`riskShort.${r}`) }))}
          />
        </div>
      </GlassCard>

      <GlassCard className="bg-white/80">
        {error ? (
          <div className="text-center">
            <p role="alert" className="mb-4 text-risk-high">{error}</p>
            <Button onClick={() => setReload((r) => r + 1)}>{t("common.retry")}</Button>
          </div>
        ) : !data ? (
          <div className="flex justify-center py-10"><Loader size="lg" label={t("common.loading")} /></div>
        ) : data.results.length === 0 ? (
          <EmptyState icon="🔍" title={t("officer.noMatch")} description={t("officer.noMatchDesc")} />
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2" aria-live="polite">
              <p className="text-base font-bold text-leaf-900">{t("officer.count", { n: n(data.count) })}</p>
              {(q || crop || risk || village) && (
                <button type="button" onClick={() => { setQ(""); setCrop(""); setRisk(""); setVillage(""); }} className="text-sm font-semibold text-leaf-700 underline underline-offset-2">
                  {t("officer.clearFilters")}
                </button>
              )}
            </div>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <caption className="sr-only">{t("officer.farmersTitle")}</caption>
                <thead className="border-b border-leaf-100 text-sm text-slate-600">
                  <tr>
                    <th scope="col" className="py-2 pr-3">{t("officer.col.farmer")}</th>
                    <th scope="col" className="py-2 pr-3">{t("officer.col.crop")}</th>
                    <th scope="col" className="py-2 pr-3">{t("officer.col.area")}</th>
                    <th scope="col" className="py-2 pr-3">{t("officer.col.source")}</th>
                    <th scope="col" className="py-2 pr-3">{t("officer.col.date")}</th>
                    <th scope="col" className="py-2">{t("officer.col.risk")}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.results.map((r) => (
                    <tr key={`${r.farmer_id}-${r.created_at}`} className="border-b border-leaf-50 last:border-0">
                      <td className="py-2.5 pr-3">
                        <p className="font-bold text-leaf-900">{r.name}{r.is_demo && <span title={t("starter.sampleMark")} className="ml-1">🧪</span>}</p>
                        {r.village && <p className="text-sm text-slate-600">{r.village}</p>}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="flex items-center gap-2"><CropIcon code={r.crop} size={26} /> {lang === "bn" ? r.crop_name_bn : r.crop_name_en}</span>
                      </td>
                      <td className="py-2.5 pr-3">{n(r.area_bigha)} {t("farmerResult.bigha")}</td>
                      <td className="py-2.5 pr-3 text-sm">{t(`officer.source.${r.source}`)}</td>
                      <td className="py-2.5 pr-3 text-sm">{dateOf(r.created_at)}</td>
                      <td className="py-2.5"><RiskBadge risk={r.risk} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile cards */}
            <ul className="flex flex-col gap-2 md:hidden">
              {data.results.map((r) => (
                <li key={`${r.farmer_id}-${r.created_at}`} className="flex items-center gap-3 rounded-xl bg-white p-3">
                  <CropIcon code={r.crop} size={34} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-leaf-900">{r.name}{r.is_demo && " 🧪"}</p>
                    <p className="truncate text-sm text-slate-600">
                      {n(r.area_bigha)} {t("farmerResult.bigha")} {lang === "bn" ? r.crop_name_bn : r.crop_name_en} · {t(`officer.source.${r.source}`)}
                    </p>
                  </div>
                  <RiskBadge risk={r.risk} />
                </li>
              ))}
            </ul>
          </>
        )}
      </GlassCard>
    </DashboardLayout>
  );
}
