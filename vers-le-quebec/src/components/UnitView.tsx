"use client";
import { useState } from "react";
import Link from "next/link";
import Tts from "@/components/Tts";

export default function UnitView({ unit, dialect }: { unit: any; dialect: "QC" | "FR" | "BOTH" }) {
  const [tab, setTab] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const lessons = unit.lessons as any[];
  const vocab = (lessons.find((l) => l.kind === "VOCAB")?.content?.items || []) as any[];

  return (
    <div className="space-y-5">
      <div>
        <Link href="/learn" className="text-sm font-semibold text-bleu">← Parcours</Link>
        <h1 className="mt-1 text-2xl font-bold text-bleu"><span className="chip-amber mr-2 align-middle">{unit.level}</span>{unit.order}. {unit.title}</h1>
        <p className="text-encre/60">{unit.description}</p>
        <ul className="mt-2 space-y-0.5 text-sm text-encre/70">
          {unit.objectives.map((o: string) => <li key={o} className="lys">{o}</li>)}
        </ul>
      </div>

      <div className="flex flex-wrap gap-2">
        {lessons.map((l, i) => (
          <button key={l.id} onClick={() => setTab(i)} className={`btn-sm ${tab === i ? "btn-primary" : "btn-ghost"}`}>{l.title}</button>
        ))}
        <button onClick={() => setTab(99)} className={`btn-sm ${tab === 99 ? "btn-accent" : "btn-ghost"}`}>Mini-quiz</button>
      </div>

      {tab !== 99 && lessons[tab] && <LessonBlock lesson={lessons[tab]} dialect={dialect} />}
      {tab === 99 && <MiniQuiz vocab={vocab} unitOrder={unit.order} done={quizDone} onDone={() => setQuizDone(true)} />}
    </div>
  );
}

function LessonBlock({ lesson, dialect }: { lesson: any; dialect: "QC" | "FR" | "BOTH" }) {
  const c = lesson.content;
  if (lesson.kind === "VOCAB") {
    return (
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-encre/50"><th className="pb-2"></th><th className="pb-2">Français</th>{dialect === "BOTH" ? <><th className="pb-2">API ⚜ QC</th><th className="pb-2">API 🇫🇷 FR</th></> : <th className="pb-2">API {dialect}</th>}<th className="pb-2">Anglais</th></tr></thead>
          <tbody>
            {c.items.map((v: any) => (
              <tr key={v.fr} className="border-t border-givre align-top">
                <td className="py-2 pr-2"><Tts text={v.fr} /></td>
                <td className="py-2 pr-3 font-semibold">{v.fr}{v.note && <p className="mt-0.5 text-xs font-normal text-erable-deep">{v.note}</p>}</td>
                {dialect === "BOTH" ? <>
                  <td className="ipa py-2 pr-3">{v.ipaQc ? `[${v.ipaQc}]` : "—"}</td>
                  <td className="ipa py-2 pr-3 opacity-60">{v.ipaEu ? `[${v.ipaEu}]` : "—"}</td>
                </> : <td className="ipa py-2 pr-3">{(dialect === "QC" ? v.ipaQc : v.ipaEu) ? `[${dialect === "QC" ? v.ipaQc : v.ipaEu}]` : "—"}</td>}
                <td className="py-2 text-encre/70">{v.en}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (lesson.kind === "GRAMMAR") {
    return (
      <div className="card space-y-4">
        <ul className="space-y-2 text-sm">{c.points.map((p: string) => <li key={p} className="lys">{p}</li>)}</ul>
        <div className="space-y-2 border-t border-givre pt-3">
          {c.examples.map((e: any) => (
            <div key={e.fr} className="text-sm"><Tts text={e.fr} className="mr-2" /><span className="font-semibold">{e.fr}</span><p className="ml-7 text-encre/50">{e.en}</p></div>
          ))}
        </div>
      </div>
    );
  }
  return <Dialogue lines={c.lines} />;
}

function Dialogue({ lines }: { lines: any[] }) {
  const [hidden, setHidden] = useState<string | null>(null);
  const whos = Array.from(new Set(lines.map((l) => l.who)));
  return (
    <div className="card space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-encre/50">Jeu de rôle — cache un rôle :</span>
        {whos.map((w) => (
          <button key={w} onClick={() => setHidden(hidden === w ? null : w)} className={`btn-sm ${hidden === w ? "btn-accent" : "btn-ghost"}`}>{w}</button>
        ))}
      </div>
      {lines.map((l, i) => (
        <div key={i} className="text-sm">
          <p><Tts text={l.fr} className="mr-2" /><span className="font-bold text-bleu">{l.who} :</span>{" "}
            {hidden === l.who ? <span className="rounded bg-encre/10 px-2 text-transparent select-none">{l.fr}</span> : <span>{l.fr}</span>}
          </p>
          <p className="ml-7 text-encre/50">{l.en}</p>
        </div>
      ))}
    </div>
  );
}

function MiniQuiz({ vocab, unitOrder, done, onDone }: { vocab: any[]; unitOrder: number; done: boolean; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const qs = vocab.slice(0, 6).map((v, idx) => {
    const wrong = vocab.filter((x) => x.fr !== v.fr).map((x) => x.en);
    const opts = [v.en, ...wrong.slice((idx * 2) % Math.max(1, wrong.length), (idx * 2) % Math.max(1, wrong.length) + 3)].slice(0, 4);
    return { fr: v.fr, answer: v.en, options: opts.sort() };
  });

  async function pick(opt: string) {
    if (picked) return;
    setPicked(opt);
    const ok = opt === qs[i].answer;
    const newScore = score + (ok ? 1 : 0);
    setScore(newScore);
    setTimeout(async () => {
      setPicked(null);
      if (i + 1 < qs.length) setI(i + 1);
      else {
        await fetch("/api/progress", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: `unit:${unitOrder}`, score: newScore, total: qs.length }) });
        onDone();
      }
    }, 700);
  }

  if (done || i >= qs.length) return <div className="card text-center"><p className="text-3xl">🎉</p><p className="font-bold">Unité complétée! {score}/{qs.length}</p><p className="text-sm text-encre/60">Le vocabulaire s'ajoutera à tes révisions.</p></div>;
  const q = qs[i];
  return (
    <div className="card space-y-3">
      <p className="text-sm text-encre/50">Question {i + 1} / {qs.length}</p>
      <p className="text-lg font-bold">Que veut dire « {q.fr} »?</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o) => (
          <button key={o} onClick={() => pick(o)}
            className={`rounded-xl border px-3 py-2 text-left text-sm font-semibold transition ${picked ? (o === q.answer ? "border-sapin bg-sapin/10" : o === picked ? "border-red-400 bg-red-50" : "border-givre") : "border-givre hover:border-bleu"}`}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}
