"use client";
import { useState } from "react";
import Tts from "@/components/Tts";
import { VANDERTRAMP, SWITCHER_EXAMPLES, PDO_RULES, SAVOIR_CONNAITRE, VERB_TABLES, PRONOUNS, PC_DRILLS } from "@/data/conjugation";

export default function Conjugation() {
  const [tab, setTab] = useState<"regles" | "sc" | "drill" | "tables">("regles");
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-bleu">Conjugaison</h1>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setTab("regles")} className={`btn-sm ${tab === "regles" ? "btn-primary" : "btn-ghost"}`}>Être ou avoir?</button>
        <button onClick={() => setTab("sc")} className={`btn-sm ${tab === "sc" ? "btn-primary" : "btn-ghost"}`}>Savoir / connaître</button>
        <button onClick={() => setTab("drill")} className={`btn-sm ${tab === "drill" ? "btn-primary" : "btn-ghost"}`}>Exercices PC</button>
        <button onClick={() => setTab("tables")} className={`btn-sm ${tab === "tables" ? "btn-primary" : "btn-ghost"}`}>Tables</button>
      </div>
      {tab === "regles" && <Regles />}
      {tab === "sc" && <FillDrill items={SAVOIR_CONNAITRE.map((x) => ({ prompt: x.fr, answer: x.answer, explain: x.why }))} freeInput />}
      {tab === "drill" && <FillDrill items={PC_DRILLS} freeInput />}
      {tab === "tables" && <Tables />}
    </div>
  );
}

function Regles() {
  return (
    <div className="space-y-4">
      <div className="card">
        <h2 className="font-bold">DR & MRS VANDERTRAMP — les 17 verbes avec ÊTRE</h2>
        <p className="mt-1 text-sm text-encre/60">Mouvement et changement d'état. Le participe s'accorde avec le sujet. Les verbes marqués ⇄ basculent vers AVOIR avec un objet direct.</p>
        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3">
          {VANDERTRAMP.map((v: any) => (
            <p key={v.verb}><Tts text={v.verb} className="mr-1" /><b>{v.verb}</b> → {v.pp} {v.switcher && <span className="chip-amber ml-1">⇄</span>}<span className="block pl-6 text-encre/50">{v.en}</span></p>
          ))}
        </div>
      </div>
      <div className="card">
        <h2 className="font-bold">Les « switchers » : être OU avoir</h2>
        <div className="mt-3 space-y-3 text-sm">
          {SWITCHER_EXAMPLES.map((s) => (
            <div key={s.rule} className="rounded-xl bg-neige p-3">
              <p className="text-sapin">✓ {s.etre}</p>
              <p className="text-erable-deep">⇄ {s.avoir}</p>
              <p className="mt-1 text-encre/50">{s.rule}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <h2 className="font-bold">L'accord du participe passé</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {PDO_RULES.map((r) => (
            <li key={r.rule} className="rounded-xl bg-neige p-3"><p>{r.rule}</p><p className="mt-1 italic text-encre/60">{r.ex}</p></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function FillDrill({ items, freeInput }: { items: { prompt: string; answer: string; explain: string }[]; freeInput?: boolean }) {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  const q = items[i];
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const ok = norm(typed) === norm(q.answer) || norm(typed) === norm(q.answer.replace(/\(e\)/g, "")) || norm(typed) === norm(q.answer.replace(/\(e\)/g, "e"));

  function check() {
    if (checked) return;
    setChecked(true);
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }));
  }
  function next() {
    setI((i + 1) % items.length);
    setTyped(""); setChecked(false);
  }

  return (
    <div className="card mx-auto max-w-xl space-y-3">
      <div className="flex items-center justify-between text-sm text-encre/50">
        <p>{i + 1} / {items.length}</p><p className="font-bold text-bleu">{score.ok}/{score.total}</p>
      </div>
      <p className="text-lg font-semibold">{q.prompt}</p>
      {freeInput && <input className="field" placeholder="Ta réponse…" value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (checked ? next() : check())} />}
      {checked && (
        <div className={`rounded-xl p-3 text-sm ${ok ? "bg-sapin/10 text-sapin" : "bg-red-50 text-red-700"}`}>
          {ok ? "Exact!" : <>Réponse : <b>{q.answer}</b></>}
          <p className="mt-1 text-encre/60">{q.explain}</p>
        </div>
      )}
      <div className="flex gap-2">
        {!checked ? <button onClick={check} className="btn-primary btn-sm">Vérifier</button> : <button onClick={next} className="btn-accent btn-sm">Suivante →</button>}
      </div>
    </div>
  );
}

function Tables() {
  const [tense, setTense] = useState("présent");
  const tenses = Array.from(new Set(VERB_TABLES.map((t) => t.tense)));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {tenses.map((t) => <button key={t} onClick={() => setTense(t)} className={`btn-sm ${tense === t ? "btn-primary" : "btn-ghost"}`}>{t}</button>)}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {VERB_TABLES.filter((t) => t.tense === tense).map((t) => (
          <div key={t.verb + t.tense} className="card">
            <p className="font-bold">{t.verb} <span className="font-normal text-encre/50">— {t.en}</span> <Tts text={t.verb} /></p>
            <table className="mt-2 w-full text-sm">
              <tbody>
                {t.forms.map((f, idx) => (
                  <tr key={idx} className="border-t border-givre">
                    <td className="py-1 pr-2 text-encre/50">{PRONOUNS[idx]}</td>
                    <td className="py-1 font-semibold">{f}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}
