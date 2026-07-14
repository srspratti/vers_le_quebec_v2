"use client";
import { useMemo, useState } from "react";
import Tts from "@/components/Tts";

export default function QuizClient({ questions, pool }: { questions: { front: string; back: string }[]; pool: string[] }) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const options = useMemo(() => {
    if (i >= questions.length) return [];
    const q = questions[i];
    const wrong = pool.filter((p) => p !== q.back).sort(() => Math.random() - 0.5).slice(0, 3);
    return [q.back, ...wrong].sort(() => Math.random() - 0.5);
  }, [i, questions, pool]);

  async function pick(o: string) {
    if (picked) return;
    setPicked(o);
    const ok = o === questions[i].back;
    const s = score + (ok ? 1 : 0);
    setScore(s);
    setTimeout(async () => {
      setPicked(null);
      if (i + 1 < questions.length) setI(i + 1);
      else {
        await fetch("/api/progress", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: "quiz:vocab", score: s, total: questions.length }) });
        setDone(true);
      }
    }, 650);
  }

  if (done) return <div className="card mx-auto max-w-lg text-center"><p className="text-3xl">🏁</p><p className="font-bold">Résultat : {score}/{questions.length}</p><a href="/quiz" className="btn-primary mt-3">Rejouer</a></div>;
  if (!questions.length) return <p>Aucune question disponible.</p>;
  const q = questions[i];
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold text-bleu">Quiz éclair</h1>
      <div className="card space-y-3">
        <p className="text-sm text-encre/50">{i + 1} / {questions.length} · Score {score}</p>
        <p className="text-xl font-bold">{q.front} <Tts text={q.front} /></p>
        <div className="grid gap-2">
          {options.map((o) => (
            <button key={o} onClick={() => pick(o)}
              className={`rounded-xl border px-3 py-2 text-left text-sm font-semibold transition ${picked ? (o === q.back ? "border-sapin bg-sapin/10" : o === picked ? "border-red-400 bg-red-50" : "border-givre") : "border-givre hover:border-bleu"}`}>
              {o}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
