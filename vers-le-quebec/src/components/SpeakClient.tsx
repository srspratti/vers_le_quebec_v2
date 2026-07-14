"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function SpeakClient({ profile, history }: { profile: any; history: any[] }) {
  const [p, setP] = useState(profile);
  if (!p) return <Onboard onDone={setP} />;
  return <Lobby profile={p} history={history} />;
}

function Onboard({ onDone }: { onDone: (p: any) => void }) {
  const [region, setRegion] = useState("");
  const [intro, setIntro] = useState("");
  const [interests, setInterests] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function save() {
    setBusy(true); setErr("");
    const res = await fetch("/api/speak/profile", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ region, intro, interests }) });
    setBusy(false);
    if (!res.ok) { setErr((await res.json()).error || "Erreur."); return; }
    onDone((await res.json()).profile);
  }
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold text-bleu">Devenir locuteur</h1>
      <p className="text-encre/60">Offre de la conversation en français à des gens qui apprennent. Tu te mets en ligne quand tu veux; tu reçois des appels seulement quand t'es disponible.</p>
      <div className="card space-y-3">
        <div><label>Ta région / ton quartier</label><input className="field mt-1" placeholder="ex.: Montréal (Villeray)" value={region} onChange={(e) => setRegion(e.target.value)} /></div>
        <div><label>Présente-toi en une phrase ou deux</label><textarea className="field mt-1" placeholder="De quoi t'aimes jaser?" value={intro} onChange={(e) => setIntro(e.target.value)} /></div>
        <div><label>Intérêts (séparés par des virgules)</label><input className="field mt-1" placeholder="hockey, cuisine, cinéma…" value={interests} onChange={(e) => setInterests(e.target.value)} /></div>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button onClick={save} disabled={busy} className="btn-accent w-full">{busy ? "Création…" : "Créer mon profil de locuteur"}</button>
      </div>
    </div>
  );
}

function Lobby({ profile, history }: { profile: any; history: any[] }) {
  const [online, setOnline] = useState(false);
  const [incoming, setIncoming] = useState<any[]>([]);
  const router = useRouter();
  const hb = useRef<any>(null);
  const poll = useRef<any>(null);

  async function setPresence(on: boolean) {
    setOnline(on);
    await fetch("/api/presence", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ online: on }) });
  }
  useEffect(() => {
    if (online) {
      hb.current = setInterval(() => fetch("/api/presence", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ online: true }) }), 25_000);
      const check = async () => {
        const res = await fetch("/api/calls/incoming");
        if (res.ok) setIncoming((await res.json()).calls || []);
      };
      check();
      poll.current = setInterval(check, 4000);
    } else {
      setIncoming([]);
    }
    return () => { clearInterval(hb.current); clearInterval(poll.current); };
  }, [online]);

  useEffect(() => () => { fetch("/api/presence", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ online: false }) }); }, []);

  async function answer(id: string, roomName: string, accept: boolean) {
    const res = await fetch(`/api/calls/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: accept ? "accept" : "decline" }) });
    if (accept && res.ok) router.push(`/call/${roomName}?call=${id}`);
    else setIncoming((l) => l.filter((c) => c.id !== id));
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-bleu">Espace locuteur</h1>
      <div className={`card flex items-center justify-between ${online ? "border-sapin" : ""}`}>
        <div>
          <p className="font-bold">{online ? "🟢 En ligne — les apprenants peuvent t'appeler" : "⚪ Hors ligne"}</p>
          <p className="text-sm text-encre/50">{profile.region} · ⭐ {profile.rating.toFixed(1)} · {profile.totalCalls} appels · {profile.totalMinutes} min offertes</p>
        </div>
        <button onClick={() => setPresence(!online)} className={online ? "btn-ghost" : "btn-accent"}>{online ? "Me déconnecter" : "Me mettre en ligne"}</button>
      </div>

      {online && (
        <div className="card space-y-3">
          <p className="font-bold">Appels entrants</p>
          {incoming.length === 0 ? <p className="text-sm text-encre/50">On attend… Garde cette page ouverte.</p> : incoming.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-erable bg-erable/5 p-3">
              <p className="font-semibold">📞 {c.learner} {c.maxMinutes ? `· vise ${c.maxMinutes} min` : "· durée libre"}</p>
              <div className="flex gap-2">
                <button onClick={() => answer(c.id, c.roomName, true)} className="btn-accent btn-sm">Répondre</button>
                <button onClick={() => answer(c.id, c.roomName, false)} className="btn-ghost btn-sm">Refuser</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <p className="font-bold">Derniers appels</p>
        {history.length === 0 ? <p className="text-sm text-encre/50">Aucun appel encore.</p> : (
          <ul className="mt-2 space-y-1 text-sm text-encre/70">
            {history.map((h) => <li key={h.id}>• {h.learner.name} — {Math.round((h.durationSec || 0) / 60)} min {h.learnerRating ? `· ⭐ ${h.learnerRating}` : ""}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
