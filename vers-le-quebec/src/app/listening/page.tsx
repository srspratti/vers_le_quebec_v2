"use client";
import { useState } from "react";
import Tts, { useVoice } from "@/components/Tts";
import Recorder from "@/components/Recorder";
import { MINIMAL_PAIRS, DICTEES, SHADOWING } from "@/data/listening";

export default function Listening() {
  const [tab, setTab] = useState<"shadow" | "pairs" | "dictee">("shadow");
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-bleu">Écoute d'ici</h1>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setTab("shadow")} className={`btn-sm ${tab === "shadow" ? "btn-primary" : "btn-ghost"}`}>Ombrage</button>
        <button onClick={() => setTab("pairs")} className={`btn-sm ${tab === "pairs" ? "btn-primary" : "btn-ghost"}`}>Paires minimales</button>
        <button onClick={() => setTab("dictee")} className={`btn-sm ${tab === "dictee" ? "btn-primary" : "btn-ghost"}`}>Dictée</button>
      </div>
      {tab === "shadow" && <Shadowing />}
      {tab === "pairs" && <Pairs />}
      {tab === "dictee" && <Dictee />}
    </div>
  );
}

function Shadowing() {
  const [i, setI] = useState(0);
  const [showEu, setShowEu] = useState(false);
  const p = SHADOWING[i];
  return (
    <div className="card space-y-4">
      <p className="text-sm text-encre/50">Écoute, puis répète PAR-DESSUS la voix, comme une ombre. Phrase {i + 1}/{SHADOWING.length}</p>
      <p className="text-xl font-bold">{p.fr} <Tts text={p.fr} /></p>
      <p className="ipa">QC [{p.ipaQc}]</p>
      {showEu ? <p className="ipa opacity-60">EU [{p.ipaEu}]</p> : <button onClick={() => setShowEu(true)} className="text-xs text-bleu underline">Comparer avec l'Europe</button>}
      <p className="text-sm text-encre/60">{p.en}</p>
      <p className="rounded-xl bg-erable/10 p-3 text-sm text-erable-deep">💡 {p.tip}</p>
      <Recorder onReady={() => {}} label="M'enregistrer pour comparer" />
      <div className="flex gap-2">
        <button onClick={() => { setI(Math.max(0, i - 1)); setShowEu(false); }} disabled={i === 0} className="btn-ghost btn-sm">← Précédente</button>
        <button onClick={() => { setI(Math.min(SHADOWING.length - 1, i + 1)); setShowEu(false); }} disabled={i === SHADOWING.length - 1} className="btn-primary btn-sm">Suivante →</button>
      </div>
    </div>
  );
}

function Pairs() {
  const voice = useVoice();
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<"a" | "b" | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  const p = MINIMAL_PAIRS[i];

  function play() {
    const which = Math.random() < 0.5 ? "a" : "b";
    setAnswer(which as any);
    setPicked(null);
    const u = new SpeechSynthesisUtterance(which === "a" ? p.a : p.b);
    if (voice) u.voice = voice;
    u.lang = voice?.lang || "fr-CA";
    u.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }
  function pick(w: string) {
    if (!answer || picked) return;
    setPicked(w);
    setScore((s) => ({ ok: s.ok + (w === answer ? 1 : 0), total: s.total + 1 }));
  }

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-encre/50">Paire {i + 1}/{MINIMAL_PAIRS.length} · <span className="chip-blue">{p.focus}</span></p>
        <p className="text-sm font-bold text-bleu">{score.ok}/{score.total}</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {(["a", "b"] as const).map((k) => (
          <button key={k} onClick={() => pick(k)}
            className={`rounded-2xl border p-4 text-center transition ${picked ? (k === answer ? "border-sapin bg-sapin/10" : k === picked ? "border-red-400 bg-red-50" : "border-givre") : "border-givre hover:border-bleu"}`}>
            <p className="text-xl font-bold">{k === "a" ? p.a : p.b}</p>
            <p className="ipa">[{k === "a" ? p.ipaA : p.ipaB}]</p>
          </button>
        ))}
      </div>
      <button onClick={play} className="btn-accent w-full">🔊 {answer && !picked ? "Réécouter" : "Jouer un des deux mots"}</button>
      {picked && <p className={`text-center text-sm font-bold ${picked === answer ? "text-sapin" : "text-red-600"}`}>{picked === answer ? "Bien entendu!" : `C'était « ${answer === "a" ? p.a : p.b} ».`}</p>}
      <p className="rounded-xl bg-neige p-3 text-sm text-encre/70">💡 {p.tip}</p>
      <div className="flex gap-2">
        <button onClick={() => { setI(Math.max(0, i - 1)); setAnswer(null); setPicked(null); }} disabled={i === 0} className="btn-ghost btn-sm">←</button>
        <button onClick={() => { setI(Math.min(MINIMAL_PAIRS.length - 1, i + 1)); setAnswer(null); setPicked(null); }} disabled={i === MINIMAL_PAIRS.length - 1} className="btn-primary btn-sm">→</button>
      </div>
    </div>
  );
}

function Dictee() {
  const voice = useVoice();
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState(false);
  const d = DICTEES[i];

  function play(rate = 0.8) {
    const u = new SpeechSynthesisUtterance(d.text);
    if (voice) u.voice = voice;
    u.lang = voice?.lang || "fr-CA";
    u.rate = rate;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }
  const norm = (s: string) => s.toLowerCase().replace(/[.,!?;:«»"']/g, "").replace(/\s+/g, " ").trim();
  const ok = norm(typed) === norm(d.text);

  return (
    <div className="card space-y-4">
      <p className="text-sm text-encre/50">Dictée {i + 1}/{DICTEES.length} · <span className="chip-amber">{d.level}</span></p>
      <div className="flex gap-2">
        <button onClick={() => play(0.8)} className="btn-accent btn-sm">🔊 Écouter</button>
        <button onClick={() => play(0.55)} className="btn-ghost btn-sm">🐢 Lentement</button>
      </div>
      <textarea className="field min-h-[90px]" placeholder="Écris ce que tu entends…" value={typed} onChange={(e) => { setTyped(e.target.value); setChecked(false); }} />
      <p className="text-xs text-encre/50">Indice : {d.hint}</p>
      {checked && (
        <div className={`rounded-xl p-3 text-sm ${ok ? "bg-sapin/10 text-sapin" : "bg-red-50 text-red-700"}`}>
          {ok ? "Parfait, mot pour mot! 🎉" : <>Pas tout à fait. Le texte était : <b>« {d.text} »</b></>}
        </div>
      )}
      <div className="flex gap-2">
        <button onClick={() => setChecked(true)} className="btn-primary btn-sm">Vérifier</button>
        <button onClick={() => { setI((i + 1) % DICTEES.length); setTyped(""); setChecked(false); }} className="btn-ghost btn-sm">Suivante →</button>
      </div>
    </div>
  );
}
