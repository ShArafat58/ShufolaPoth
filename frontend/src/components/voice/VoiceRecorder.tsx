import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { localDigits } from "../../utils/banglaDigits";

const MAX_SECONDS = 90;

type VoiceRecorderProps = { busy?: boolean; onRecorded: (audio: Blob) => void };

/** Big round mic button. Records with the browser (MediaRecorder) and hands back the audio. */
export default function VoiceRecorder({ busy = false, onRecorded }: VoiceRecorderProps) {
  const { t, i18n } = useTranslation();
  const reduce = useReducedMotion();
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<number | null>(null);
  const supported = typeof window !== "undefined" && "MediaRecorder" in window && Boolean(navigator.mediaDevices?.getUserMedia);

  useEffect(() => () => stopTracks(), []);

  function stopTracks() {
    if (timer.current) window.clearInterval(timer.current);
    recorder.current?.stream.getTracks().forEach((track) => track.stop());
  }

  async function start() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => MediaRecorder.isTypeSupported(m));
      const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      chunks.current = [];
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = () => {
        stopTracks();
        setRecording(false);
        const blob = new Blob(chunks.current, { type: rec.mimeType || "audio/webm" });
        if (blob.size > 1000) onRecorded(blob);
        else setError(t("survey.tooShort"));
      };
      recorder.current = rec;
      rec.start();
      setSeconds(0);
      setRecording(true);
      timer.current = window.setInterval(() => {
        setSeconds((s) => {
          if (s + 1 >= MAX_SECONDS) rec.state === "recording" && rec.stop();
          return s + 1;
        });
      }, 1000);
    } catch {
      setError(t("survey.micDenied"));
    }
  }

  function stop() {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }

  if (!supported) return <p className="rounded-xl bg-white/90 p-3 text-sm text-slate-700">{t("survey.noMic")}</p>;

  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex h-40 w-40 items-center justify-center">
        <AnimatePresence>
          {recording &&
            !reduce &&
            [0, 1, 2].map((i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-risk-high/25"
                initial={{ scale: 0.6, opacity: 0.8 }}
                animate={{ scale: 1.5, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.6, ease: "easeOut" }}
              />
            ))}
        </AnimatePresence>
        <motion.button
          type="button"
          onClick={recording ? stop : start}
          disabled={busy}
          whileTap={{ scale: 0.92 }}
          aria-pressed={recording}
          aria-label={recording ? t("survey.stop") : t("survey.record")}
          className={`relative z-10 flex h-28 w-28 items-center justify-center rounded-full text-5xl shadow-2xl transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 disabled:opacity-60 ${
            recording ? "bg-risk-high text-white" : "bg-leaf-700 text-white hover:bg-leaf-800"
          }`}
        >
          {recording ? "⏹" : "🎙️"}
        </motion.button>
      </div>
      <p className="text-lg font-bold text-leaf-900" aria-live="polite">
        {recording
          ? `${t("survey.listening")} ${localDigits(`${mm}:${ss}`, i18n.language)}`
          : busy
            ? t("survey.transcribing")
            : t("survey.tapToSpeak")}
      </p>
      {error && <p role="alert" className="text-sm font-semibold text-risk-high">{error}</p>}
    </div>
  );
}
