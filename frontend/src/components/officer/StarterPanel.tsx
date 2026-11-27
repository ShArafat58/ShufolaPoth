import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getMarket, sampleData } from "../../services/officer";
import type { MarketItem } from "../../types";
import { apiErrorMessage } from "../../utils/apiError";
import { nameOf } from "../../utils/i18nName";
import Button from "../ui/Button";
import CropIcon from "../ui/CropIcon";
import GlassCard from "../ui/GlassCard";
import RiskBadge from "./RiskBadge";

/** For an upazila with no plans yet: how to start, plus the real national market picture. */
export default function StarterPanel({ onChanged }: { onChanged: () => void }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { user } = useAuth();
  const [market, setMarket] = useState<MarketItem[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const u = user?.upazila;
  const link = u ? `${window.location.origin}/farmer?dv=${u.division_id}&d=${u.district.id}&u=${u.id}` : `${window.location.origin}/farmer`;
  const shareText = t("starter.shareText", { area: u ? nameOf(u, lang) : "", link });

  useEffect(() => {
    getMarket().then(setMarket).catch(() => setMarket([]));
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  async function addSample() {
    setBusy(true);
    setError("");
    try {
      await sampleData("add");
      onChanged();
    } catch (e) {
      setError(apiErrorMessage(e, t));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <GlassCard className="bg-white/80">
        <h2 className="text-2xl text-leaf-900">🚀 {t("starter.title")}</h2>
        <p className="mt-1 text-slate-700">{t("starter.subtitle")}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-3 rounded-2xl bg-white p-4">
            <p className="font-bold text-leaf-900">🔗 {t("starter.shareTitle")}</p>
            <p className="text-sm text-slate-600">{t("starter.shareDesc")}</p>
            <div className="mt-auto flex flex-wrap gap-2">
              <Button className="min-h-[40px] px-4 text-sm" onClick={copy}>{copied ? `✅ ${t("starter.copied")}` : t("starter.copy")}</Button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center rounded-xl bg-[#25D366] px-4 text-sm font-semibold text-white"
              >
                WhatsApp
              </a>
            </div>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl bg-white p-4">
            <p className="font-bold text-leaf-900">🎙️ {t("starter.surveyTitle")}</p>
            <p className="text-sm text-slate-600">{t("starter.surveyDesc")}</p>
            <Link to="/officer/survey" className="mt-auto inline-flex min-h-[40px] items-center justify-center rounded-xl bg-leaf-700 px-4 text-sm font-semibold text-white">
              {t("starter.surveyBtn")}
            </Link>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-gold-300 bg-gold-100/40 p-4">
            <p className="font-bold text-leaf-900">🧪 {t("starter.sampleTitle")}</p>
            <p className="text-sm text-slate-700">{t("starter.sampleDesc")}</p>
            <Button variant="gold" className="mt-auto min-h-[40px] text-sm" loading={busy} onClick={addSample}>{t("starter.sampleBtn")}</Button>
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-sm font-semibold text-risk-high">{error}</p>}
      </GlassCard>

      <GlassCard className="bg-white/80">
        <h2 className="text-2xl text-leaf-900">{t("starter.marketTitle")}</h2>
        <p className="mb-4 text-sm text-slate-600">{t("starter.marketDesc")}</p>
        {market === null ? null : (
          <ul className="grid gap-3 md:grid-cols-2">
            {market.map((m) => (
              <li key={m.crop_code} className="flex gap-3 rounded-2xl bg-white p-3">
                <CropIcon code={m.crop_code} size={36} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-leaf-900">{nameOf(m, lang)}</p>
                    <RiskBadge risk={m.risk} />
                  </div>
                  <p className="mt-1 line-clamp-3 text-sm text-slate-700">{lang === "en" ? m.reason_en : m.reason_bn}</p>
                  {m.url && (
                    <a href={m.url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-leaf-700 underline underline-offset-2">
                      {t("farmerResult.source", { source: m.source })} ↗
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
    </>
  );
}
