"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const DURATIONS = [{ v: 5, l: "5 min" }, { v: 10, l: "10 min" }, { v: 15, l: "15 min" }, { v: 0, l: "Libre" }];

export default function Practice() {
  const [speakers, setSpeakers] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [dur, setDur] = useState(10);
  const [calling, setCalling] = useState<{ id: string; name: string } | null>(null);
  const [notice, setNotice] = useState("");
  const router = useRouter();
  const cancelRef = useRef(false);

  async function load() {
    const res = await fetch("/api/speakers/online");
    if (res.ok) { setSpeakers((await res.json()).speakers || []); }
    setLoaded(true);
  }
  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, []);

  async function call(sp: any) {
    setNotice("");
    const res = await fetch("/api/calls", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ speakerUserId: sp.userId, maxMinutes: dur || null }) });
    if (!res.ok) { setNotice((await res.json()).error || "Impossible d'appeler."); load(); return; }
    const { call } = await res.json();
    setCalling({ id: call.id, name: sp.name });
    cancelRef.current = false;
    const started = Date.now();
    const poll = setInterval(async () => {
      if (cancelRef.current) { clearInterval(poll); return; }
      const r = await fetch(`/api/calls/${call.id}`);
      if (!r.ok) return;
      const { call: c } = await r.json();
      if (c.status === "ACTIVE") {
        clearInterval(poll);
        router.push(`/call/${c.roomName}?call=${call.id}&init=1`);
      } else if (c.status === "DECLINED") {
        clearInterval(poll); setCalling(null); setNotice(`${sp.name} ne peut pas répondre là. Essaie quelqu'un d'autre!`); load();
      } else if (Date.now() - started > 45_000) {
        clearInterval(poll);
        await fetch(`/api/calls/${call.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "missed" }) });
        setCalling(null); setNotice("Pas de réponse. Le locuteur est peut-être occupé."); load();
      }
    }, 2500);
  }

  async function cancelCall() {
    if (!calling) return;
    cancelRef.current = true;
    await fetch(`/api/calls/${calling.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "missed" }) });
    setCalling(null);
  }

  if (calling) {
    return (
      <div className="card mx-auto max-w-sm space-y-4 text-center">
        <p className="animate-pulse text-4xl">📞</p>
        <p className="font-bold">Ça sonne chez {calling.name}…</p>
        <p className="text-sm text-encre/50">Prépare ton micro. La séance démarre dès qu'on décroche.</p>
        <button onClick={cancelCall} className="btn-ghost btn-sm">Annuler</button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-bleu">Parler avec un Québécois — maintenant</h1>
        <p className="text-encre/60">Choisis une durée, choisis une personne en ligne, pis jase. C'est de la vraie conversation, pas un cours.</p>
      </div>
      <div className="card flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-encre/70">Durée visée :</span>
        {DURATIONS.map((d) => (
          <button key={d.v} onClick={() => setDur(d.v)} className={`btn-sm ${dur === d.v ? "btn-primary" : "btn-ghost"}`}>{d.l}</button>
        ))}
      </div>
      {notice && <p className="rounded-xl bg-erable/10 p-3 text-sm text-erable-deep">{notice}</p>}
      {!loaded ? <p className="text-encre/50">Recherche des locuteurs en ligne…</p> : speakers.length === 0 ? (
        <div className="card text-center">
          <p className="text-3xl">🌙</p>
          <p className="font-bold">Personne en ligne pour l'instant</p>
          <p className="text-sm text-encre/60">Les locuteurs se connectent surtout le soir. En attendant : le tuteur IA jase 24/7.</p>
          <div className="mt-3 flex justify-center gap-2">
            <Link href="/tutor" className="btn-primary btn-sm">🤖 Jaser avec le tuteur</Link>
            <Link href="/speak" className="btn-ghost btn-sm">Devenir locuteur</Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {speakers.map((s) => (
            <div key={s.id} className="card">
              <div className="flex items-center justify-between">
                <p className="font-bold"><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-sapin" />{s.name}</p>
                <p className="text-sm text-encre/50">⭐ {s.rating.toFixed(1)} · {s.totalCalls} appels</p>
              </div>
              <p className="text-sm text-encre/50">{s.region}</p>
              <p className="mt-1 text-sm text-encre/70">{s.intro}</p>
              <div className="mt-2 flex flex-wrap gap-1">{s.interests.map((i: string) => <span key={i} className="chip-gray">{i}</span>)}</div>
              <button onClick={() => call(s)} className="btn-accent mt-3 w-full">📞 Appeler {dur ? `(${dur} min)` : "(durée libre)"}</button>
            </div>
          ))}
        </div>
      )}
      <div className="card">
        <p className="font-bold">T'es à l'aise en français? Donne au suivant.</p>
        <p className="text-sm text-encre/60">Mets-toi en ligne quand ça te tente et reçois des appels de gens qui apprennent. 5 minutes de jasette, ça change une semaine.</p>
        <Link href="/speak" className="btn-primary btn-sm mt-2">Devenir locuteur bénévole</Link>
      </div>
    </div>
  );
}
