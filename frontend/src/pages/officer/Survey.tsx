import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { officerTabs } from "../../components/officer/officerTabs";
import Button from "../../components/ui/Button";
import CropIcon from "../../components/ui/CropIcon";
import GlassCard from "../../components/ui/GlassCard";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import VoiceRecorder from "../../components/voice/VoiceRecorder";
import { getSeasonCrops } from "../../services/farmers";
import { parseSurvey, saveSurvey, transcribeAudio, type SurveyEntry } from "../../services/officer";
import type { Crop } from "../../types";
import { apiErrorMessage } from "../../utils/apiError";
import { localDigits } from "../../utils/banglaDigits";
import { nameOf } from "../../utils/i18nName";

const EMPTY: SurveyEntry = { name: "", village: "", crop_code: "", area_bigha: null, land_type: "", has_irrigation: null };

/** Field survey: speak (or type) notes -> AI makes rows -> officer checks -> save. */
export default function Survey() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const n = (v: number | string) => localDigits(v, lang);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [looksLikeAdvice, setLooksLikeAdvice] = useState(false);
  const area = user?.upazila ? `${nameOf(user.upazila, lang)}, ${nameOf(user.upazila.district, lang)}` : "";
  const [crops, setCrops] = useState<Crop[]>([]);
  const [text, setText] = useState("");
  const [fromVoice, setFromVoice] = useState(false);
  const [busy, setBusy] = useState<"voice" | "parse" | "save" | null>(null);
  const [entries, setEntries] = useState<SurveyEntry[] | null>(null);
  const [aiUsed, setAiUsed] = useState(true);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});

  useEffect(() => {
    getSeasonCrops().then((s) => setCrops(s.crops)).catch(() => undefined);
  }, []);

  async function onRecorded(audio: Blob) {
    setBusy("voice");
    setMessage(null);
    try {
      const spoken = await transcribeAudio(audio);
      setText((old) => (old.trim() ? `${old.trim()} ${spoken}` : spoken));
      setFromVoice(true);
    } catch (e) {
      setMessage({ kind: "error", text: t("survey.voiceFailed") + " " + apiErrorMessage(e, t) });
    } finally {
      setBusy(null);
    }
  }

  async function organise() {
    setBusy("parse");
    setMessage(null);
    try {
      const result = await parseSurvey(text);
      setAiUsed(result.ai && result.entries.length > 0);
      setEntries(result.entries.length ? result.entries : null);
      setRowErrors({});
      setLooksLikeAdvice(!result.entries.length);
      if (!result.entries.length) setMessage({ kind: "error", text: t(result.ai_down ? "survey.aiDown" : "survey.nothingFound") });
    } catch (e) {
      setMessage({ kind: "error", text: apiErrorMessage(e, t) });
    } finally {
      setBusy(null);
    }
  }

  function update(i: number, patch: Partial<SurveyEntry>) {
    setEntries((rows) => rows && rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
    setRowErrors((errs) => ({ ...errs, [i]: "" }));
  }

  async function save() {
    if (!entries) return;
    const errs: Record<number, string> = {};
    entries.forEach((e, i) => {
      if (e.name.trim().length < 2) errs[i] = t("survey.needName");
      else if (!e.crop_code) errs[i] = t("survey.needCrop");
      else if (!e.area_bigha || e.area_bigha < 0.01 || e.area_bigha > 1000) errs[i] = t("survey.needArea");
    });
    setRowErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    setBusy("save");
    try {
      const { created } = await saveSurvey(entries, fromVoice ? "voice" : "officer");
      setMessage({ kind: "ok", text: t("survey.saved", { n: n(created), area }) });
      setEntries(null);
      setText("");
      setFromVoice(false);
    } catch (e) {
      setMessage({ kind: "error", text: apiErrorMessage(e, t) });
    } finally {
      setBusy(null);
    }
  }

  const cropOptions = crops.map((c) => ({ value: c.code, label: nameOf(c, lang) }));

  return (
    <DashboardLayout tabs={officerTabs(t)} image="officerApp">
      <GlassCard className="bg-white/75">
        <h1 className="text-3xl text-leaf-900">🎙️ {t("survey.title")}</h1>
        <p className="mt-1 text-slate-700">{t("survey.subtitle")}</p>
        <p className="mt-2 text-sm text-slate-600">
          {t("survey.notAdvice")}{" "}
          <Link to="/officer/advice" className="font-bold text-leaf-700 underline underline-offset-2">📨 {t("officer.tabs.advice")} →</Link>
        </p>
        {area && <p className="mt-3 inline-block rounded-full bg-leaf-700 px-4 py-1.5 text-sm font-bold text-white">📍 {t("survey.forArea", { area })}</p>}
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <GlassCard className="flex flex-col items-center gap-4 bg-white/75 text-center">
          <h2 className="text-2xl text-leaf-900">{t("survey.step1")}</h2>
          <VoiceRecorder busy={busy !== null} onRecorded={onRecorded} />
          <p className="text-sm text-slate-600">{t("survey.example")}</p>
        </GlassCard>

        <GlassCard className="flex flex-col gap-3 bg-white/75">
          <h2 className="text-2xl text-leaf-900">{t("survey.step2")}</h2>
          <label htmlFor="survey-text" className="text-sm font-bold text-slate-900">{t("survey.textLabel")}</label>
          <textarea
            id="survey-text"
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("survey.textPh")}
            className="w-full rounded-xl border border-leaf-100 bg-white/95 p-3 text-base leading-relaxed text-slate-900 shadow-inner focus:border-leaf-500 focus:outline-none focus:ring-4 focus:ring-gold-300/60"
          />
          <div className="flex flex-wrap gap-2">
            <Button onClick={organise} loading={busy === "parse"} disabled={busy !== null || text.trim().length < 3}>
              ✨ {t("survey.organise")}
            </Button>
            <Button
              variant="secondary"
              disabled={busy !== null}
              onClick={() => {
                setText(t("survey.sample"));
                setFromVoice(false);
              }}
            >
              {t("survey.useSample")}
            </Button>
            <Button variant="ghost" disabled={busy !== null} onClick={() => setEntries((rows) => [...(rows ?? []), { ...EMPTY }])}>
              ＋ {t("survey.manual")}
            </Button>
          </div>
        </GlassCard>
      </div>

      <AnimatePresence>
        {message && (
          <motion.p
            role={message.kind === "error" ? "alert" : "status"}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`rounded-xl p-4 font-semibold ${message.kind === "ok" ? "bg-leaf-50 text-leaf-800" : "bg-white/90 text-risk-high"}`}
          >
            {message.text}
            {message.kind === "error" && looksLikeAdvice && (
              <button
                type="button"
                onClick={() => navigate("/officer/advice", { state: { note: text } })}
                className="mt-2 block rounded-lg bg-leaf-700 px-4 py-2 text-sm font-bold text-white"
              >
                📨 {t("survey.goAdvice")}
              </button>
            )}
            {message.kind === "ok" && (
              <span className="ml-2 inline-flex gap-3">
                <Link to="/officer/farmers" className="underline underline-offset-2">{t("survey.seeFarmers")}</Link>
                <Link to="/officer" className="underline underline-offset-2">{t("survey.seeDashboard")}</Link>
              </span>
            )}
          </motion.p>
        )}
      </AnimatePresence>

      {entries && (
        <GlassCard className="bg-white/80">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl text-leaf-900">{t("survey.step3")}</h2>
            {aiUsed && <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-gold-700">✨ {t("survey.aiNote")}</span>}
          </div>
          <p className="-mt-2 mb-4 text-sm text-slate-600">{t("survey.step3Hint")}</p>
          <ul className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {entries.map((e, i) => (
                <motion.li
                  key={i}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ delay: i * 0.05 }}
                  className={`rounded-2xl border bg-white p-4 ${rowErrors[i] ? "border-risk-high" : "border-leaf-100"}`}
                >
                  <div className="mb-3 flex items-center gap-3">
                    <CropIcon code={e.crop_code || "default"} size={36} />
                    <p className="flex-1 font-bold text-leaf-900">{t("survey.entry", { n: n(i + 1) })}</p>
                    <button
                      type="button"
                      onClick={() => setEntries((rows) => { const left = (rows ?? []).filter((_, j) => j !== i); return left.length ? left : null; })}
                      className="rounded-full px-3 py-1 text-sm font-semibold text-risk-high hover:bg-red-50"
                      aria-label={t("survey.remove", { n: n(i + 1) })}
                    >
                      ✕ {t("survey.removeShort")}
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <Input required label={t("survey.farmerName")} value={e.name} onChange={(ev) => update(i, { name: ev.target.value })} />
                    <Input label={t("farmerForm.village")} value={e.village} onChange={(ev) => update(i, { village: ev.target.value })} />
                    <Select required label={t("officer.col.crop")} placeholder={t("survey.pickCrop")} value={e.crop_code} onChange={(ev) => update(i, { crop_code: ev.target.value })} options={cropOptions} />
                    <Input
                      required
                      type="number"
                      inputMode="decimal"
                      min={0.01}
                      max={1000}
                      step={0.01}
                      label={t("survey.areaBigha")}
                      value={e.area_bigha ?? ""}
                      onChange={(ev) => update(i, { area_bigha: ev.target.value === "" ? null : Number(ev.target.value) })}
                    />
                  </div>
                  {rowErrors[i] && <p role="alert" className="mt-2 text-sm font-semibold text-risk-high">{rowErrors[i]}</p>}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setEntries((rows) => [...(rows ?? []), { ...EMPTY }])}>＋ {t("survey.addRow")}</Button>
            <Button size="lg" onClick={save} loading={busy === "save"} disabled={busy !== null}>
              💾 {t("survey.save", { n: n(entries.length) })}
            </Button>
          </div>
        </GlassCard>
      )}
    </DashboardLayout>
  );
}
