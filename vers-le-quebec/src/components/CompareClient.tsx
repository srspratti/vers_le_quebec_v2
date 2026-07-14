"use client";
import { useState } from "react";
import Tts from "@/components/Tts";

const CAT_FR: Record<string, string> = { vocabulary: "Vocabulaire", expression: "Expressions", phonetics: "Phonétique", grammar: "Grammaire" };

export default function CompareClient({ entries }: { entries: any[] }) {
  const cats = ["tous", ...Array.from(new Set(entries.map((e) => e.category)))];
  const [cat, setCat] = useState("tous");
  const list = cat === "tous" ? entries : entries.filter((e) => e.category === cat);
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-bleu">Québec ⇄ France, côte à côte</h1>
        <p className="text-encre/60">Le même sens, deux façons de le dire. Écoute les deux, adopte celle d'ici.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={`btn-sm ${cat === c ? "btn-primary" : "btn-ghost"}`}>{c === "tous" ? "Tout" : CAT_FR[c] || c}</button>)}
      </div>
      <div className="space-y-3">
        {list.map((e) => (
          <div key={e.id} className="card">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold uppercase tracking-wide text-encre/50">{e.meaning}</p>
              {e.diffWord && <span className="chip-amber">mots différents</span>}
            </div>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-bleu/5 p-3">
                <p className="font-bold text-bleu">⚜ {e.qcWord} <Tts text={e.qcWord} /></p>
                {e.qcIpa && <p className="ipa">{e.qcIpa}</p>}
                <p className="mt-1 text-sm text-encre/70">{e.qcNote}</p>
              </div>
              <div className="rounded-xl bg-neige p-3">
                <p className="font-bold">🇫🇷 {e.frWord} <Tts text={e.frWord} /></p>
                {e.frIpa && <p className="ipa opacity-70">{e.frIpa}</p>}
                <p className="mt-1 text-sm text-encre/70">{e.frNote}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
