"use client";
import { useEffect, useState } from "react";
import Tts from "@/components/Tts";

export default function Flashcards() {
  const [cards, setCards] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, dueCount: 0 });
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/cards/due");
    const data = await res.json();
    setCards(data.due || []);
    setStats({ total: data.total, dueCount: data.dueCount });
    setI(0); setFlipped(false); setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function grade(g: number) {
    const card = cards[i];
    await fetch(`/api/cards/${card.id}/review`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ grade: g }) });
    setFlipped(false);
    if (i + 1 < cards.length) setI(i + 1);
    else load();
  }

  if (loading) return <p className="text-encre/50">Chargement de tes cartes…</p>;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-bleu">Révision espacée</h1>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-ghost btn-sm">+ Carte perso</button>
      </div>
      <p className="text-sm text-encre/60">{stats.dueCount} dues · {stats.total} cartes au total</p>
      {showAdd && <AddCard onAdded={() => { setShowAdd(false); load(); }} />}

      {cards.length === 0 ? (
        <div className="card text-center"><p className="text-3xl">☕</p><p className="font-bold">Rien à réviser pour l'instant!</p><p className="text-sm text-encre/60">Reviens plus tard, ou complète une unité pour nourrir ton paquet.</p></div>
      ) : (
        <div className="card min-h-[220px] space-y-4 text-center">
          <p className="text-xs text-encre/40">{i + 1} / {cards.length} · {cards[i].tag}</p>
          <p className="text-2xl font-bold">{cards[i].front} <Tts text={cards[i].front} /></p>
          {flipped ? (
            <>
              {cards[i].ipaQc && <p className="ipa">[{cards[i].ipaQc}]</p>}
              <p className="text-lg text-encre/80">{cards[i].back}</p>
              {cards[i].note && <p className="text-sm text-erable-deep">{cards[i].note}</p>}
              <div className="grid grid-cols-4 gap-2 pt-2">
                <button onClick={() => grade(1)} className="btn btn-sm bg-red-100 text-red-700 hover:bg-red-200">À revoir</button>
                <button onClick={() => grade(2)} className="btn btn-sm bg-erable/15 text-erable-deep hover:bg-erable/25">Difficile</button>
                <button onClick={() => grade(3)} className="btn btn-sm bg-bleu/10 text-bleu hover:bg-bleu/20">Correct</button>
                <button onClick={() => grade(4)} className="btn btn-sm bg-sapin/10 text-sapin hover:bg-sapin/20">Facile</button>
              </div>
            </>
          ) : (
            <button onClick={() => setFlipped(true)} className="btn-primary">Voir la réponse</button>
          )}
        </div>
      )}
    </div>
  );
}

function AddCard({ onAdded }: { onAdded: () => void }) {
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [note, setNote] = useState("");
  async function add() {
    if (!front || !back) return;
    await fetch("/api/cards", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ front, back, note }) });
    setFront(""); setBack(""); setNote("");
    onAdded();
  }
  return (
    <div className="card space-y-2">
      <input className="field" placeholder="Recto (français)" value={front} onChange={(e) => setFront(e.target.value)} />
      <input className="field" placeholder="Verso (traduction)" value={back} onChange={(e) => setBack(e.target.value)} />
      <input className="field" placeholder="Note (facultatif)" value={note} onChange={(e) => setNote(e.target.value)} />
      <button onClick={add} className="btn-accent btn-sm">Ajouter à mon paquet</button>
    </div>
  );
}
