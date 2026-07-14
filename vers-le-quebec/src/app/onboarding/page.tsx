"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Opt = [string, string, string];
type Q = { key: string; q: string; sub: string; opts: Opt[] };

// Questionnaire hérité de Bilingue, traduit et adapté à Vers le Québec.
const QUESTIONS: Q[] = [
  {
    key: "dialect", q: "Quel français est-ce que tu vises?", sub: "Ça oriente le vocabulaire, l'accent des audios et les exemples.",
    opts: [
      ["⚜", "Québécois — je vis (ou m'en viens) au Québec", "QC"],
      ["🇫🇷", "Européen / métropolitain", "FR"],
      ["🌍", "Les deux, côte à côte", "BOTH"],
    ],
  },
  {
    key: "level", q: "Ton niveau de français, en ce moment?", sub: "On ajustera au fil des unités.",
    opts: [
      ["🌱", "Débutant complet (A1)", "A1"],
      ["🌿", "Je me débrouille (A2)", "A2"],
      ["🌳", "Conversationnel (B1)", "B1"],
      ["🏔️", "Avancé (B2+)", "B2"],
    ],
  },
  {
    key: "learningStyle", q: "Tu apprends mieux quand tu…", sub: "On détecte ton style pour adapter les suggestions.",
    opts: [
      ["👂", "Écoutes et répètes (auditif)", "AUDITORY"],
      ["👁️", "Vois les choses écrites (visuel)", "VISUAL"],
      ["✍️", "Écris et fais des exercices (kinesthésique)", "KINESTHETIC"],
      ["🗣️", "Parles avec du monde (social)", "SOCIAL"],
    ],
  },
  {
    key: "dailyGoalMin", q: "Combien de temps par jour?", sub: "On calibre ta série (streak) pour que ça reste réaliste.",
    opts: [
      ["⚡", "5 minutes — léger", "5"],
      ["☕", "15 minutes — régulier", "15"],
      ["🔥", "30 minutes — sérieux", "30"],
      ["🚀", "45 minutes et plus — intensif", "45"],
    ],
  },
  {
    key: "motivation", q: "Pourquoi le français, pour toi?", sub: "Léa (le tuteur IA) et tes suggestions s'en inspirent.",
    opts: [
      ["🍁", "M'installer et travailler au Québec", "Immigration et travail au Québec"],
      ["💼", "Décrocher une job ou une promotion", "Carrière"],
      ["❤️", "La famille, le chum ou la blonde", "Famille et amour"],
      ["🎭", "La culture, les voyages, le plaisir", "Culture et voyages"],
    ],
  },
];

export default function Onboarding() {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const q = QUESTIONS[i];

  async function pick(value: string) {
    const next = { ...answers, [q.key]: value };
    setAnswers(next);
    if (i + 1 < QUESTIONS.length) { setI(i + 1); return; }
    setBusy(true);
    await fetch("/api/onboarding", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...next, dailyGoalMin: parseInt(next.dailyGoalMin, 10) }),
    });
    router.push("/dashboard"); router.refresh();
  }

  return (
    <div className="mx-auto max-w-md space-y-5 py-8">
      <div className="flex gap-1.5">
        {QUESTIONS.map((_, x) => <div key={x} className={`h-1.5 flex-1 rounded-full ${x <= i ? "bg-erable" : "bg-givre"}`} />)}
      </div>
      <div>
        <h1 className="text-2xl font-bold text-bleu">{q.q}</h1>
        <p className="text-sm text-encre/60">{q.sub}</p>
      </div>
      <div className="space-y-2">
        {q.opts.map(([emoji, label, value]) => (
          <button key={value + label} disabled={busy} onClick={() => pick(value)}
            className="card flex w-full items-center gap-3 text-left transition hover:border-bleu">
            <span className="text-2xl">{emoji}</span>
            <span className="font-semibold">{label}</span>
          </button>
        ))}
      </div>
      {i > 0 && <button onClick={() => setI(i - 1)} className="text-sm font-semibold text-bleu">← Question précédente</button>}
    </div>
  );
}
