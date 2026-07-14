"use client";
import { useCallback, useEffect, useState } from "react";

export function useVoice() {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  useEffect(() => {
    const pick = () => {
      const vs = window.speechSynthesis?.getVoices?.() || [];
      const qc = vs.find((v) => v.lang === "fr-CA") || vs.find((v) => v.lang?.startsWith("fr")) || null;
      setVoice(qc);
    };
    pick();
    window.speechSynthesis?.addEventListener?.("voiceschanged", pick);
    return () => window.speechSynthesis?.removeEventListener?.("voiceschanged", pick);
  }, []);
  return voice;
}

export default function Tts({ text, rate = 0.92, className = "" }: { text: string; rate?: number; className?: string }) {
  const voice = useVoice();
  const speak = useCallback(() => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice?.lang || "fr-CA";
    u.rate = rate;
    window.speechSynthesis.speak(u);
  }, [text, rate, voice]);
  return (
    <button type="button" onClick={speak} className={`text-bleu hover:text-erable ${className}`} aria-label={`Écouter : ${text}`} title="Écouter">
      🔊
    </button>
  );
}
