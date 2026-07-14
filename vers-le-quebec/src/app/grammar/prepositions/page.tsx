"use client";
import { useState } from "react";
import { PREP_A_DE, PREP_GEO, PREP_FIXED, PREP_REFERENCE } from "@/data/prepositions";

const SETS = [
  { key: "ade", label: "à / de + infinitif", items: PREP_A_DE },
  { key: "geo", label: "Géographie", items: PREP_GEO },
  { key: "fixed", label: "Expressions figées", items: PREP_FIXED },
] as const;

export default function Prepositions() {
  const [tab, setTab] = useState<string>("ade");
  const [showRef, setShowRef] = useState(false);
  const set = SETS.find((s) => s.key === tab)!;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-bleu">Prépositions</h1>
        <button onClick={() => { setShowRef(!showRef); }} className="btn-ghost btn-sm no-print">{showRef ? "Retour aux exercices" : "📄 Aide-mémoire imprimable"}</button>
      </div>
      {showRef ? <Reference /> : (
        <>
          <div className="flex flex-wrap gap-2 no-print">
            {SETS.map((s) => <button key={s.key} onClick={() => setTab(s.key)} className={`btn-sm ${tab === s.key ? "btn-primary" : "btn-ghost"}`}>{s.label}</button>)}
          </div>
          <McqDrill key={tab} items={set.items} />
        </>
      )}
    </div>
  );
}

function Reference() {
  return (
    <div className="space-y-3">
      <button onClick={() => window.print()} className="btn-accent btn-sm no-print">🖨️ Imprimer / PDF</button>
      {PREP_REFERENCE.map((sec) => (
        <div key={sec.head} className="card">
          <h2 className="font-bold text-bleu">{sec.head}</h2>
          <p className="mt-2 text-sm leading-7">{sec.items.join(" · ")}</p>
        </div>
      ))}
    </div>
  );
}

function McqDrill({ items }: { items: { prompt: string; answer: string; options: string[]; explain: string }[] }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  const q = items[i];
  function pick(o: string) {
    if (picked) return;
    setPicked(o);
    setScore((s) => ({ ok: s.ok + (o === q.answer ? 1 : 0), total: s.total + 1 }));
  }
  return (
    <div className="card mx-auto max-w-xl space-y-3">
      <div className="flex items-center justify-between text-sm text-encre/50">
        <p>{i + 1} / {items.length}</p><p className="font-bold text-bleu">{score.ok}/{score.total}</p>
      </div>
      <p className="text-lg font-semibold">{q.prompt}</p>
      <div className="flex flex-wrap gap-2">
        {q.options.map((o) => (
          <button key={o} onClick={() => pick(o)}
            className={`rounded-xl border px-4 py-2 font-bold transition ${picked ? (o === q.answer ? "border-sapin bg-sapin/10" : o === picked ? "border-red-400 bg-red-50" : "border-givre") : "border-givre hover:border-bleu"}`}>
            {o}
          </button>
        ))}
      </div>
      {picked && <p className="rounded-xl bg-neige p-3 text-sm text-encre/70">{q.explain}</p>}
      <button onClick={() => { setI((i + 1) % items.length); setPicked(null); }} className="btn-primary btn-sm">Suivante →</button>
    </div>
  );
}
