"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function BookingWidget({ teacherProfileId, hourlyRate, trialRate, teacherName }: {
  teacherProfileId: string; hourlyRate: number; trialRate: number; teacherName: string;
}) {
  const [dur, setDur] = useState(60);
  const [days, setDays] = useState<{ label: string; slots: string[] }[]>([]);
  const [slot, setSlot] = useState<string | null>(null);
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const router = useRouter();

  useEffect(() => {
    setSlot(null);
    fetch(`/api/teachers/${teacherProfileId}/slots?dur=${dur}`)
      .then((r) => r.json())
      .then((d) => setDays(d.days || []));
  }, [teacherProfileId, dur]);

  async function book() {
    if (!slot) return;
    setBusy(true); setErr("");
    const res = await fetch("/api/bookings", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ teacherProfileId, startsAt: slot, durationMin: dur, topic }),
    });
    setBusy(false);
    if (!res.ok) { setErr((await res.json()).error || "Erreur lors de la demande."); return; }
    setDone(true);
    setTimeout(() => router.push("/sessions"), 1200);
  }

  const price = dur === 30 ? trialRate : Math.round(hourlyRate * dur / 60);

  if (done) return <div className="card text-center"><p className="text-3xl">📨</p><p className="font-bold">Demande envoyée à {teacherName}!</p><p className="text-sm text-encre/60">Tu recevras une confirmation dans « Mes séances ».</p></div>;

  return (
    <div className="card space-y-4">
      <h2 className="font-bold">Réserver une séance</h2>
      <div className="flex gap-2">
        <button onClick={() => setDur(30)} className={`btn-sm ${dur === 30 ? "btn-primary" : "btn-ghost"}`}>Essai 30 min — {trialRate} $</button>
        <button onClick={() => setDur(60)} className={`btn-sm ${dur === 60 ? "btn-primary" : "btn-ghost"}`}>60 min — {hourlyRate} $</button>
      </div>
      {days.length === 0 ? <p className="text-sm text-encre/50">Aucun créneau dans les 14 prochains jours.</p> : (
        <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
          {days.map((d) => (
            <div key={d.label}>
              <p className="text-sm font-semibold text-encre/70">{d.label}</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {d.slots.map((s) => (
                  <button key={s} onClick={() => setSlot(s)}
                    className={`rounded-lg border px-2.5 py-1 text-sm ${slot === s ? "border-bleu bg-bleu text-white" : "border-givre hover:border-bleu"}`}>
                    {new Intl.DateTimeFormat("fr-CA", { timeZone: "America/Toronto", hour: "2-digit", minute: "2-digit" }).format(new Date(s))}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <input className="field" placeholder="Sujet souhaité (ex.: préparer mon entrevue, unité 15…)" value={topic} onChange={(e) => setTopic(e.target.value)} />
      {err && <p className="text-sm text-red-600">{err}</p>}
      <button onClick={book} disabled={!slot || busy} className="btn-accent w-full">{busy ? "Envoi…" : slot ? `Demander cette séance — ${price} $` : "Choisis un créneau"}</button>
      <p className="text-xs text-encre/40">Heures affichées en heure de Montréal. Paiement (démo) après confirmation du prof.</p>
    </div>
  );
}
