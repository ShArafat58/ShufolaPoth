import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { officerTabs } from "../../components/officer/officerTabs";
import Button from "../../components/ui/Button";
import CropIcon from "../../components/ui/CropIcon";
import EmptyState from "../../components/ui/EmptyState";
import GlassCard from "../../components/ui/GlassCard";
import Loader from "../../components/ui/Loader";
import Select from "../../components/ui/Select";
import VoiceRecorder from "../../components/voice/VoiceRecorder";
import { useAuth } from "../../context/AuthContext";
import {
  countRecipients,
  draftAdvice,
  getAdviceHistory,
  getBalancePlan,
  getOfficerFarmers,
  sendAdvice,
  transcribeAudio,
} from "../../services/officer";
import type { AdviceHistoryItem, AdviceTarget, BalanceItem, OfficerPlanRow } from "../../types";
import { apiErrorMessage } from "../../utils/apiError";
import { localDigits } from "../../utils/banglaDigits";
import { nameOf } from "../../utils/i18nName";

type TargetType = AdviceTarget["type"];
const fieldClass =
  "w-full rounded-xl border border-leaf-100 bg-white/95 p-3 text-base leading-relaxed text-slate-900 shadow-inner focus:border-leaf-500 focus:outline-none focus:ring-4 focus:ring-gold-300/60";

/** Balance plan + write (or speak) a note, let AI polish it, choose who gets it, send. */
export default function Advice() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const n = (v: number | string) => localDigits(v, lang);
  const { user } = useAuth();
  const location = useLocation();
  const area = user?.upazila ? `${nameOf(user.upazila, lang)}, ${nameOf(user.upazila.district, lang)}` : "";
  const composeRef = useRef<HTMLDivElement>(null);

  const [balance, setBalance] = useState<BalanceItem[] | null>(null);
  const [rows, setRows] = useState<OfficerPlanRow[]>([]);
  const [history, setHistory] = useState<AdviceHistoryItem[] | null>(null);
  const [loadError, setLoadError] = useState("");

  const [targetType, setTargetType] = useState<TargetType>("all");
  const [cropCode, setCropCode] = useState("");
  const [farmerId, setFarmerId] = useState("");
  const [recipients, setRecipients] = useState<number | null>(null);
  const [note, setNote] = useState((location.state as { note?: string } | null)?.note ?? "");
  const [moveFrom, setMoveFrom] = useState("");
  const [moveTo, setMoveTo] = useState("");
  const [showMic, setShowMic] = useState(false);
  const [draft, setDraft] = useState<{ bn: string; en: string; ai: boolean } | null>(null);
  const [busy, setBusy] = useState<"voice" | "draft" | "send" | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const loadAll = useCallback(() => {
    setLoadError("");
    Promise.all([getBalancePlan(), getOfficerFarmers({}), getAdviceHistory()])
      .then(([b, f, h]) => {
        setBalance(b);
        setRows(f.results);
        setHistory(h);
      })
      .catch((e) => setLoadError(apiErrorMessage(e, t)));
  }, [t]);
  useEffect(loadAll, [loadAll]);

  const target: AdviceTarget =
    targetType === "crop" ? { type: "crop", crop_code: cropCode } : targetType === "farmer" ? { type: "farmer", farmer_id: farmerId || null } : { type: "all" };
  const targetReady = targetType === "all" || (targetType === "crop" && cropCode) || (targetType === "farmer" && farmerId);

  useEffect(() => {
    setConfirming(false);
    if (!targetReady) {
      setRecipients(null);
      return;
    }
    countRecipients(target).then(setRecipients).catch(() => setRecipients(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetType, cropCode, farmerId]);

  const cropOptions = [...new Map(rows.map((r) => [r.crop, lang === "bn" ? r.crop_name_bn : r.crop_name_en])).entries()].map(([value, label]) => ({ value, label }));
  const farmerOptions = rows.map((r) => ({ value: r.farmer_id, label: `${r.name}${r.village ? ` (${r.village})` : ""} · ${lang === "bn" ? r.crop_name_bn : r.crop_name_en}` }));

  function applyBalance(item: BalanceItem) {
    const moves = item.moves.map((m) => `${nameOf(m, lang)} ${n(m.bigha)} ${t("farmerResult.bigha")}`).join(", ");
    setTargetType("crop");
    setCropCode(item.crop_code);
    setMoveFrom(item.crop_code);
    setMoveTo(item.moves[0]?.crop_code ?? "");
    setNote(t("advice2.balanceNote", { crop: nameOf(item, lang), bigha: n(item.excess_bigha), moves: moves || t("advice2.otherCrops") }));
    setDraft(null);
    composeRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function onVoice(audio: Blob) {
    setBusy("voice");
    try {
      const spoken = await transcribeAudio(audio);
      setNote((old) => (old.trim() ? `${old.trim()} ${spoken}` : spoken));
      setShowMic(false);
    } catch (e) {
      setNotice({ kind: "error", text: t("survey.voiceFailed") + " " + apiErrorMessage(e, t) });
    } finally {
      setBusy(null);
    }
  }

  async function polish() {
    setBusy("draft");
    setNotice(null);
    try {
      const d = await draftAdvice(note, target);
      setDraft({ bn: d.message_bn, en: d.message_en, ai: d.ai });
    } catch (e) {
      setNotice({ kind: "error", text: apiErrorMessage(e, t) });
    } finally {
      setBusy(null);
    }
  }

  async function send() {
    if (!draft) return;
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setBusy("send");
    try {
      const { sent } = await sendAdvice({ message_bn: draft.bn, message_en: draft.en, target, from_crop: moveFrom, to_crop: moveTo });
      setNotice({ kind: "ok", text: t("advice2.sent", { n: n(sent), area }) });
      setDraft(null);
      setNote("");
      setMoveFrom("");
      setMoveTo("");
      getAdviceHistory().then(setHistory).catch(() => undefined);
    } catch (e) {
      setNotice({ kind: "error", text: apiErrorMessage(e, t) });
    } finally {
      setBusy(null);
      setConfirming(false);
    }
  }

  const dateOf = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short" }) : "");

  return (
    <DashboardLayout tabs={officerTabs(t)} image="officerApp">
      <GlassCard className="bg-white/75">
        <h1 className="text-3xl text-leaf-900">📨 {t("advice2.title")}</h1>
        <p className="mt-1 text-slate-700">{t("advice2.subtitle")}</p>
        {area && <p className="mt-3 inline-block rounded-full bg-leaf-700 px-4 py-1.5 text-sm font-bold text-white">📍 {t("advice2.area", { area })}</p>}
      </GlassCard>

      {loadError ? (
        <GlassCard className="bg-white/80 text-center">
          <p role="alert" className="mb-4 text-risk-high">{loadError}</p>
          <Button onClick={loadAll}>{t("common.retry")}</Button>
        </GlassCard>
      ) : balance === null ? (
        <div className="flex justify-center py-10"><GlassCard className="bg-white/70"><Loader size="lg" label={t("common.loading")} /></GlassCard></div>
      ) : (
        <>
          {/* 1. Balance plan */}
          <GlassCard className="bg-white/75">
            <h2 className="text-2xl text-leaf-900">⚖️ {t("advice2.balanceTitle")}</h2>
            <p className="mb-4 text-sm text-slate-600">{t("advice2.balanceHint")}</p>
            {balance.length === 0 ? (
              <EmptyState icon="🎉" title={t("advice2.noExcess")} description={t("advice2.noExcessDesc")} />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {balance.map((item) => (
                  <div key={item.crop_code} className="rounded-2xl border border-risk-high/40 bg-white/95 p-4">
                    <div className="flex items-center gap-3">
                      <CropIcon code={item.crop_code} size={40} />
                      <div>
                        <p className="text-lg font-bold text-leaf-900">{nameOf(item, lang)}</p>
                        <p className="text-sm text-slate-600">
                          {item.ratio !== null ? t("officer.ofDemand", { pct: n(Math.round(item.ratio * 100)) }) : t("advice2.noDemand")}
                          {" · "}
                          <strong className="text-risk-high">{t("advice2.excess", { bigha: n(item.excess_bigha) })}</strong>
                        </p>
                      </div>
                    </div>
                    {item.moves.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-semibold text-slate-700">{t("advice2.moveTo")}</span>
                        {item.moves.map((m) => (
                          <span key={m.crop_code} className="inline-flex items-center gap-1 rounded-full bg-leaf-50 px-3 py-1 font-semibold text-leaf-800">
                            <CropIcon code={m.crop_code} size={18} /> {nameOf(m, lang)} {n(m.bigha)} {t("farmerResult.bigha")}
                          </span>
                        ))}
                      </div>
                    )}
                    <details className="mt-3 text-sm">
                      <summary className="cursor-pointer font-semibold text-leaf-700">{t("advice2.perFarmer", { n: n(item.farmers.length) })}</summary>
                      <ul className="mt-2 flex flex-col gap-1">
                        {item.farmers.slice(0, 8).map((f) => (
                          <li key={f.farmer_id} className="flex justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5">
                            <span>{f.name}{f.village && <span className="text-slate-500"> · {f.village}</span>}</span>
                            <span className="whitespace-nowrap">{n(f.area_bigha)} → <strong className="text-risk-high">−{n(f.suggest_bigha)}</strong></span>
                          </li>
                        ))}
                      </ul>
                    </details>
                    <Button className="mt-4" fullWidth onClick={() => applyBalance(item)}>✍️ {t("advice2.writeForCrop", { crop: nameOf(item, lang) })}</Button>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {/* 2. Compose */}
          <div ref={composeRef} className="scroll-mt-24">
            <GlassCard className="flex flex-col gap-4 bg-white/80">
              <h2 className="text-2xl text-leaf-900">✍️ {t("advice2.composeTitle")}</h2>

              <div>
                <p className="mb-2 text-sm font-bold text-slate-900">{t("advice2.who")}<span className="ml-1 text-risk-high">*</span></p>
                <div role="radiogroup" className="grid gap-2 sm:grid-cols-3">
                  {(["all", "crop", "farmer"] as TargetType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      role="radio"
                      aria-checked={targetType === type}
                      onClick={() => setTargetType(type)}
                      className={`rounded-xl border-2 p-3 text-left font-bold transition ${targetType === type ? "border-leaf-700 bg-leaf-700 text-white" : "border-leaf-100 bg-white text-leaf-900 hover:border-leaf-300"}`}
                    >
                      {t(`advice2.target.${type}`)}
                    </button>
                  ))}
                </div>
                <div className="mt-3 max-w-md">
                  {targetType === "crop" && (
                    <Select required label={t("officer.col.crop")} placeholder={t("survey.pickCrop")} value={cropCode} onChange={(e) => setCropCode(e.target.value)} options={cropOptions} />
                  )}
                  {targetType === "farmer" && (
                    <Select required label={t("officer.col.farmer")} placeholder={t("advice2.pickFarmer")} value={farmerId} onChange={(e) => setFarmerId(e.target.value)} options={farmerOptions} />
                  )}
                </div>
                <p className="mt-2 text-sm font-semibold text-leaf-800" aria-live="polite">
                  {recipients === null ? t("advice2.pickTarget") : t("advice2.recipients", { n: n(recipients), area })}
                </p>
              </div>

              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="advice-note" className="text-sm font-bold text-slate-900">{t("advice2.noteLabel")}<span className="ml-1 text-risk-high">*</span></label>
                  <button type="button" onClick={() => setShowMic((s) => !s)} className="rounded-full bg-leaf-50 px-3 py-1.5 text-sm font-bold text-leaf-800">
                    🎙️ {showMic ? t("advice2.hideMic") : t("advice2.speak")}
                  </button>
                </div>
                <AnimatePresence>
                  {showMic && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <div className="mb-3 rounded-2xl bg-white/80 py-3"><VoiceRecorder busy={busy !== null} onRecorded={onVoice} /></div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <textarea id="advice-note" rows={3} value={note} onChange={(e) => { setNote(e.target.value); setDraft(null); }} placeholder={t("advice2.notePh")} className={fieldClass} />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button onClick={polish} loading={busy === "draft"} disabled={busy !== null || note.trim().length < 3 || !targetReady}>✨ {t("advice2.polish")}</Button>
                <Button variant="secondary" disabled={busy !== null || note.trim().length < 3} onClick={() => setDraft({ bn: note.trim(), en: "", ai: false })}>
                  {t("advice2.asIs")}
                </Button>
              </div>

              <AnimatePresence>
                {draft && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-3 rounded-2xl border-2 border-gold-300 bg-gold-100/40 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-leaf-900">👀 {t("advice2.preview")}</p>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-gold-700">{draft.ai ? `✨ ${t("advice2.byAi")}` : t("advice2.yourWords")}</span>
                    </div>
                    <label htmlFor="advice-bn" className="sr-only">{t("advice2.preview")}</label>
                    <textarea id="advice-bn" rows={5} value={draft.bn} onChange={(e) => { setDraft({ ...draft, bn: e.target.value }); setConfirming(false); }} className={fieldClass} />
                    {draft.en && (
                      <details className="text-sm">
                        <summary className="cursor-pointer font-semibold text-leaf-700">{t("advice2.english")}</summary>
                        <textarea rows={4} value={draft.en} onChange={(e) => setDraft({ ...draft, en: e.target.value })} className={`${fieldClass} mt-2`} aria-label={t("advice2.english")} />
                      </details>
                    )}
                    <Button size="lg" variant={confirming ? "danger" : "primary"} onClick={send} loading={busy === "send"} disabled={busy !== null || !targetReady || !recipients || draft.bn.trim().length < 5}>
                      {confirming ? `⚠️ ${t("advice2.confirm", { n: n(recipients ?? 0) })}` : `📨 ${t("advice2.send", { n: n(recipients ?? 0) })}`}
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>

              {notice && (
                <p role={notice.kind === "ok" ? "status" : "alert"} className={`rounded-xl p-4 font-semibold ${notice.kind === "ok" ? "bg-leaf-50 text-leaf-800" : "bg-white text-risk-high"}`}>
                  {notice.text}
                </p>
              )}
            </GlassCard>
          </div>

          {/* 3. History */}
          <GlassCard className="bg-white/75">
            <h2 className="mb-4 text-2xl text-leaf-900">🗂️ {t("advice2.historyTitle")}</h2>
            {!history || history.length === 0 ? (
              <EmptyState icon="📭" title={t("advice2.noHistory")} />
            ) : (
              <ul className="flex flex-col gap-3">
                {history.map((h, i) => (
                  <li key={h.batch ?? i} className="rounded-2xl bg-white/95 p-4">
                    <p className="line-clamp-3 text-slate-800">{lang === "en" && h.message_en ? h.message_en : h.message_bn}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                      <span className="text-slate-500">{dateOf(h.created_at)}</span>
                      <span className="font-semibold text-leaf-800">📨 {t("advice2.sentTo", { n: n(h.total) })}</span>
                      <span className="font-semibold text-leaf-700">✅ {n(h.accepted)}</span>
                      <span className="font-semibold text-slate-600">🤔 {n(h.declined)}</span>
                    </div>
                    <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
                      <div className="bg-risk-low" style={{ width: `${(h.accepted / h.total) * 100}%` }} />
                      <div className="bg-slate-400" style={{ width: `${(h.declined / h.total) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </GlassCard>
        </>
      )}
    </DashboardLayout>
  );
}
