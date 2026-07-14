"use client";
import { useEffect, useRef, useState } from "react";
import Tts from "@/components/Tts";
import Recorder from "@/components/Recorder";
import { SHADOWING } from "@/data/listening";

export default function Pronunciation() {
  const [text, setText] = useState(SHADOWING[0].fr);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const transcriptRef = useRef<string>("");
  const recogRef = useRef<any>(null);

  function loadHistory() {
    fetch("/api/recordings").then((r) => r.json()).then((d) => setHistory(d.recordings || [])).catch(() => {});
  }
  useEffect(loadHistory, []);

  // Reconnaissance vocale (Web Speech) : fournit un transcript au coach Claude — flux hérité de Bilingue.
  function startTranscript() {
    transcriptRef.current = "";
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    try {
      const r = new SR();
      r.lang = "fr-CA";
      r.continuous = true;
      r.interimResults = false;
      r.onresult = (e: any) => {
        for (let i = e.resultIndex; i < e.results.length; i++) transcriptRef.current += e.results[i][0].transcript + " ";
      };
      r.start();
      recogRef.current = r;
    } catch {}
  }
  function stopTranscript() { try { recogRef.current?.stop(); } catch {} }

  async function analyze() {
    if (!blob) return;
    setBusy(true); setResult(null);
    const fd = new FormData();
    fd.append("text", text);
    fd.append("audio", new File([blob], "essai.webm", { type: blob.type }));
    if (transcriptRef.current.trim()) fd.append("transcript", transcriptRef.current.trim());
    const res = await fetch("/api/pronunciation/score", { method: "POST", body: fd });
    setResult(await res.json());
    setBusy(false);
    loadHistory();
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-2xl font-bold text-bleu">Prononciation</h1>
      <div className="card space-y-3">
        <label>Phrase à travailler</label>
        <textarea className="field" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="flex flex-wrap items-center gap-2">
          <Tts text={text} />
          <span className="text-sm text-encre/50">Écoute le modèle, puis enregistre-toi.</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SHADOWING.slice(0, 5).map((s) => (
            <button key={s.fr} onClick={() => { setText(s.fr); setResult(null); }} className="chip-gray hover:bg-bleu/10">{s.fr.slice(0, 26)}…</button>
          ))}
        </div>
        <Recorder onStart={startTranscript} onReady={(b) => { stopTranscript(); setBlob(b); setResult(null); }} />
        <button onClick={analyze} disabled={!blob || busy} className="btn-accent">{busy ? "Analyse…" : "Analyser ma prononciation"}</button>
      </div>

      {result && !result.error && (
        <div className="card space-y-4">
          <div className="flex items-center gap-4">
            <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full border-4 border-bleu">
              <p className="font-display text-2xl font-bold text-bleu">{result.score}</p>
            </div>
            <div>
              <p className="font-bold">{result.score >= 85 ? "Excellent! Presque montréalais." : result.score >= 70 ? "Bien! Quelques sons à polir." : "Bon départ — on cible les sons clés."}</p>
              {result.transcript && <p className="text-xs text-encre/50">Entendu : « {result.transcript} »</p>}
              {result.note && <p className="text-xs text-encre/50">{result.note}</p>}
            </div>
          </div>
          {result.words && (
            <div className="flex flex-wrap gap-1.5">
              {result.words.map((w: any) => (
                <span key={w.word + w.score} className={`chip ${w.score >= 85 ? "bg-sapin/10 text-sapin" : w.score >= 70 ? "bg-erable/15 text-erable-deep" : "bg-red-100 text-red-700"}`}>{w.word}</span>
              ))}
            </div>
          )}
          <div className="space-y-2">
            {result.tips?.map((t: any, i: number) => (
              <div key={i} className="rounded-xl bg-neige p-3 text-sm">
                <span className="ipa font-bold">{t.phoneme}</span> — {t.tip}
              </div>
            ))}
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="card">
          <p className="font-bold">Mes derniers essais</p>
          <ul className="mt-2 space-y-2">
            {history.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="truncate">{r.phrase}</span>
                <span className="flex shrink-0 items-center gap-2">
                  {r.scorePct != null && <span className={`chip ${r.scorePct >= 85 ? "bg-sapin/10 text-sapin" : "bg-erable/15 text-erable-deep"}`}>{r.scorePct}</span>}
                  {r.audioUrl?.startsWith("/") || r.audioUrl?.startsWith("http") ? <audio controls src={r.audioUrl} className="h-8 w-36" /> : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
