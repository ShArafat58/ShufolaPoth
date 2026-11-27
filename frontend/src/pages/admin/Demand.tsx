import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { adminTabs } from "../../components/admin/adminTabs";
import LocationSelect, { EMPTY_LOCATION, type Location } from "../../components/forms/LocationSelect";
import DashboardLayout from "../../components/layout/DashboardLayout";
import RiskBadge from "../../components/officer/RiskBadge";
import Button from "../../components/ui/Button";
import CropIcon from "../../components/ui/CropIcon";
import GlassCard from "../../components/ui/GlassCard";
import Input from "../../components/ui/Input";
import Loader from "../../components/ui/Loader";
import { getDemand, saveDemand } from "../../services/admin";
import type { DemandItem } from "../../types";
import { apiErrorMessage } from "../../utils/apiError";
import { localDigits } from "../../utils/banglaDigits";
import { nameOf } from "../../utils/i18nName";

/** Enter the real demand of an upazila (from the upazila agriculture office) so the crowd meter uses local numbers. */
export default function Demand() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const n = (v: number | string) => localDigits(v, lang);
  const [location, setLocation] = useState<Location>(EMPTY_LOCATION);
  const [items, setItems] = useState<DemandItem[] | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [source, setSource] = useState("");
  const [busy, setBusy] = useState<"load" | "save" | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  function load(upazila: number) {
    setBusy("load");
    setNotice(null);
    getDemand(upazila)
      .then((d) => {
        setItems(d.items);
        setValues(Object.fromEntries(d.items.map((i) => [i.crop_code, i.demand_tonnes === null ? "" : String(i.demand_tonnes)])));
        setSource(d.items.find((i) => i.source)?.source ?? "");
      })
      .catch((e) => setNotice({ ok: false, text: apiErrorMessage(e, t) }))
      .finally(() => setBusy(null));
  }

  useEffect(() => {
    setItems(null);
    if (location.upazilaId) load(location.upazilaId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.upazilaId]);

  async function save() {
    if (!location.upazilaId || !items) return;
    setBusy("save");
    try {
      const { saved } = await saveDemand(
        location.upazilaId,
        items.map((i) => ({ crop_code: i.crop_code, demand_tonnes: values[i.crop_code] ? Number(values[i.crop_code]) : null })),
        source
      );
      setNotice({ ok: true, text: t("admin.demandSaved", { n: n(saved) }) });
      load(location.upazilaId);
    } catch (e) {
      setNotice({ ok: false, text: apiErrorMessage(e, t) });
    } finally {
      setBusy(null);
    }
  }

  return (
    <DashboardLayout tabs={adminTabs(t)} image="admin">
      <GlassCard className="bg-white/75">
        <h1 className="text-3xl text-leaf-900">📏 {t("admin.demandTitle")}</h1>
        <p className="text-slate-700">{t("admin.demandHint")}</p>
        <div className="mt-4"><LocationSelect value={location} onChange={setLocation} /></div>
      </GlassCard>

      {busy === "load" ? (
        <div className="flex justify-center py-10"><GlassCard className="bg-white/70"><Loader size="lg" label={t("common.loading")} /></GlassCard></div>
      ) : items ? (
        <GlassCard className="bg-white/80">
          <ul className="flex flex-col gap-3">
            {items.map((i) => {
              const demand = Number(values[i.crop_code] || 0);
              const pct = demand ? Math.round((i.planned_tonnes / demand) * 100) : null;
              return (
                <li key={i.crop_code} className="grid items-center gap-3 rounded-2xl bg-white p-3 sm:grid-cols-[1.4fr_1fr_1.2fr_auto]">
                  <span className="flex items-center gap-2 font-bold text-leaf-900"><CropIcon code={i.crop_code} size={30} /> {nameOf(i, lang)}</span>
                  <span className="text-sm text-slate-700">
                    {t("admin.plannedLine", { bigha: n(i.planned_bigha), tonnes: n(Math.round(i.planned_tonnes)) })}
                  </span>
                  <Input
                    label={t("admin.demandTonnes")}
                    type="number"
                    inputMode="decimal"
                    min={0.1}
                    value={values[i.crop_code] ?? ""}
                    onChange={(e) => setValues((v) => ({ ...v, [i.crop_code]: e.target.value }))}
                  />
                  <span className="flex flex-col items-end gap-1 text-sm">
                    {pct !== null && <span className="font-bold text-slate-800">{t("officer.ofDemand", { pct: n(pct) })}</span>}
                    <RiskBadge risk={i.risk} />
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 max-w-xl">
            <Input label={t("admin.demandSource")} placeholder={t("admin.demandSourcePh")} value={source} onChange={(e) => setSource(e.target.value)} />
          </div>
          <p className="mt-2 text-sm text-slate-600">{t("admin.demandNote")}</p>
          <Button size="lg" className="mt-4" onClick={save} loading={busy === "save"} disabled={busy !== null}>💾 {t("admin.demandSave")}</Button>
          {notice && <p role={notice.ok ? "status" : "alert"} className={`mt-3 rounded-xl p-3 font-semibold ${notice.ok ? "bg-leaf-50 text-leaf-800" : "bg-white text-risk-high"}`}>{notice.text}</p>}
        </GlassCard>
      ) : (
        notice && <p role="alert" className="rounded-xl bg-white/90 p-3 text-risk-high">{notice.text}</p>
      )}
    </DashboardLayout>
  );
}
