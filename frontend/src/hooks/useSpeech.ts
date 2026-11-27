import { useCallback, useEffect, useRef, useState } from "react";

/** Read text aloud with the browser's own voices (Web Speech API, free, no server). */
export function useSpeech(lang: "bn" | "en") {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const queue = useRef(0);

  useEffect(() => {
    if (!supported) return;
    const pick = () => {
      const voices = window.speechSynthesis.getVoices();
      const match = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
      setVoice(match.find((v) => /bd/i.test(v.lang)) ?? match.find((v) => /google/i.test(v.name)) ?? match[0] ?? null);
    };
    pick();
    window.speechSynthesis.addEventListener("voiceschanged", pick);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", pick);
  }, [lang, supported]);

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  // Stop when the page or language changes.
  useEffect(() => stop, [stop, lang]);

  const speak = useCallback(
    (text: string) => {
      if (!supported || !voice) return;
      window.speechSynthesis.cancel();
      // Chrome stops long utterances, so read one sentence at a time.
      const parts = text.split(/(?<=[।.!?])\s+/).map((s) => s.trim()).filter(Boolean);
      const run = ++queue.current;
      setSpeaking(true);
      parts.forEach((part, i) => {
        const u = new SpeechSynthesisUtterance(part);
        u.voice = voice;
        u.lang = voice.lang;
        u.rate = 0.95;
        if (i === parts.length - 1) u.onend = () => run === queue.current && setSpeaking(false);
        u.onerror = () => run === queue.current && setSpeaking(false);
        window.speechSynthesis.speak(u);
      });
    },
    [supported, voice],
  );

  return { canSpeak: supported && Boolean(voice), speaking, speak, stop };
}
