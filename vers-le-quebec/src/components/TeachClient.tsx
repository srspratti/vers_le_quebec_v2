"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Recorder, { uploadBlob } from "@/components/Recorder";
import { WEEKDAYS_FR, minToHHMM } from "@/lib/mtl";

const fmt = (iso: string) => new Intl.DateTimeFormat("fr-CA", { timeZone: "America/Toronto", dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

export default function TeachClient({ profile, bookings, homework, threads }: any) {
  if (!profile) return <Onboard />;
  return <Dashboard profile={profile} bookings={bookings} homework={homework} threads={threads} />;
}

function Onboard() {
  const [f, setF] = useState({ headline: "", bio: "", specialties: "", hourlyRateCad: "35", trialRateCad: "15", yearsExperience: "3" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const router = useRouter();
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  async function save() {
    setBusy(true); setErr("");
    const res = await fetch("/api/teach/profile", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
    setBusy(false);
    if (!res.ok) { setErr((await res.json()).error || "Erreur."); return; }
    router.refresh();
  }
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold text-bleu">Devenir prof sur Vers le Québec</h1>
      <p className="text-encre/60">Fixe ton tarif et ton horaire. Tu reçois : des demandes de séances vidéo, des devoirs à corriger (texte et audio) et des questions d'élèves.</p>
      <div className="card space-y-3">
        <div><label>Titre accrocheur</label><input className="field mt-1" placeholder="ex.: Prononciation québécoise sans stress" value={f.headline} onChange={set("headline")} /></div>
        <div><label>Bio</label><textarea className="field mt-1 min-h-[100px]" placeholder="Ton approche, ton expérience…" value={f.bio} onChange={set("bio")} /></div>
        <div><label>Spécialités (virgules)</label><input className="field mt-1" placeholder="Prononciation, Entrevues, B1-B2…" value={f.specialties} onChange={set("specialties")} /></div>
        <div className="grid grid-cols-3 gap-3">
          <div><label>Tarif $/h</label><input className="field mt-1" type="number" value={f.hourlyRateCad} onChange={set("hourlyRateCad")} /></div>
          <div><label>Essai 30 min $</label><input className="field mt-1" type="number" value={f.trialRateCad} onChange={set("trialRateCad")} /></div>
          <div><label>Années d'exp.</label><input className="field mt-1" type="number" value={f.yearsExperience} onChange={set("yearsExperience")} /></div>
        </div>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button onClick={save} disabled={busy} className="btn-accent w-full">{busy ? "Création…" : "Créer mon profil de prof"}</button>
      </div>
    </div>
  );
}

function Dashboard({ profile, bookings, homework, threads }: any) {
  const [tab, setTab] = useState<"demandes" | "seances" | "horaire" | "devoirs" | "questions">("demandes");
  const requested = bookings.filter((b: any) => b.status === "REQUESTED");
  const confirmed = bookings.filter((b: any) => b.status === "CONFIRMED");
  const pendingHw = homework.filter((h: any) => h.status === "SUBMITTED");
  const TABS = [
    ["demandes", `Demandes${requested.length ? ` (${requested.length})` : ""}`],
    ["seances", `Séances${confirmed.length ? ` (${confirmed.length})` : ""}`],
    ["horaire", "Horaire"],
    ["devoirs", `Devoirs${pendingHw.length ? ` (${pendingHw.length})` : ""}`],
    ["questions", "Questions"],
  ] as const;
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-bleu">Espace prof</h1>
        <p className="text-sm text-encre/50">{profile.headline} · {profile.hourlyRateCad} $/h · ⭐ {profile.rating.toFixed(1)}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {TABS.map(([k, l]) => <button key={k} onClick={() => setTab(k as any)} className={`btn-sm ${tab === k ? "btn-primary" : "btn-ghost"}`}>{l}</button>)}
      </div>
      {tab === "demandes" && <Requests items={requested} />}
      {tab === "seances" && <Confirmed items={confirmed} />}
      {tab === "horaire" && <Schedule initial={profile.availability} />}
      {tab === "devoirs" && <HomeworkInbox items={homework} />}
      {tab === "questions" && <Questions items={threads} />}
    </div>
  );
}

function Requests({ items }: { items: any[] }) {
  const router = useRouter();
  async function act(id: string, action: string) {
    await fetch(`/api/bookings/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ action }) });
    router.refresh();
  }
  if (!items.length) return <p className="text-sm text-encre/50">Aucune demande en attente. Elles apparaîtront ici dès qu'un apprenant réserve.</p>;
  return (
    <div className="space-y-3">
      {items.map((b) => (
        <div key={b.id} className="card">
          <p className="font-bold">{fmt(b.startsAt)} · {b.durationMin} min · {b.priceCad} $</p>
          <p className="text-sm text-encre/60">{b.learner.name}{b.topic ? ` — « ${b.topic} »` : ""}</p>
          <div className="mt-2 flex gap-2">
            <button onClick={() => act(b.id, "accept")} className="btn-accent btn-sm">Accepter</button>
            <button onClick={() => act(b.id, "decline")} className="btn-ghost btn-sm">Refuser</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function Confirmed({ items }: { items: any[] }) {
  const now = Date.now();
  if (!items.length) return <p className="text-sm text-encre/50">Aucune séance confirmée à venir.</p>;
  return (
    <div className="space-y-3">
      {items.map((b) => {
        const joinable = now >= new Date(b.startsAt).getTime() - 10 * 60_000 && now <= new Date(b.endsAt).getTime() + 15 * 60_000;
        return (
          <div key={b.id} className="card flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-bold">{fmt(b.startsAt)} · {b.durationMin} min</p>
              <p className="text-sm text-encre/60">{b.learner.name} · {b.paid ? "payé ✓" : "paiement en attente"}</p>
            </div>
            {joinable && <Link href={`/call/${b.roomName}`} className="btn-primary btn-sm">🎥 Rejoindre</Link>}
          </div>
        );
      })}
    </div>
  );
}

function Schedule({ initial }: { initial: any[] }) {
  const [slots, setSlots] = useState<any[]>(initial.map((s) => ({ weekday: s.weekday, startMinute: s.startMinute, endMinute: s.endMinute })));
  const [saved, setSaved] = useState(false);
  const HOURS = Array.from({ length: 33 }, (_, i) => 6 * 60 + i * 30); // 06:00 → 22:00
  function add() { setSlots([...slots, { weekday: 1, startMinute: 17 * 60, endMinute: 19 * 60 }]); }
  function up(i: number, k: string, v: number) { const c = [...slots]; c[i] = { ...c[i], [k]: v }; setSlots(c); }
  function del(i: number) { setSlots(slots.filter((_, x) => x !== i)); }
  async function save() {
    await fetch("/api/teach/availability", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ slots }) });
    setSaved(true); setTimeout(() => setSaved(false), 1500);
  }
  return (
    <div className="card space-y-3">
      <p className="text-sm text-encre/60">Ton horaire hebdomadaire récurrent, en heure de Montréal. Les apprenants voient des créneaux concrets générés à partir de ces fenêtres.</p>
      {slots.map((s, i) => (
        <div key={i} className="flex flex-wrap items-center gap-2 text-sm">
          <select className="field w-auto" value={s.weekday} onChange={(e) => up(i, "weekday", +e.target.value)}>
            {WEEKDAYS_FR.map((d, x) => <option key={d} value={x}>{d}</option>)}
          </select>
          <select className="field w-auto" value={s.startMinute} onChange={(e) => up(i, "startMinute", +e.target.value)}>
            {HOURS.map((m) => <option key={m} value={m}>{minToHHMM(m)}</option>)}
          </select>
          <span>→</span>
          <select className="field w-auto" value={s.endMinute} onChange={(e) => up(i, "endMinute", +e.target.value)}>
            {HOURS.map((m) => <option key={m} value={m}>{minToHHMM(m)}</option>)}
          </select>
          <button onClick={() => del(i)} className="text-red-600">✕</button>
        </div>
      ))}
      <div className="flex gap-2">
        <button onClick={add} className="btn-ghost btn-sm">+ Fenêtre</button>
        <button onClick={save} className="btn-accent btn-sm">{saved ? "Enregistré ✓" : "Enregistrer l'horaire"}</button>
      </div>
    </div>
  );
}

function HomeworkInbox({ items }: { items: any[] }) {
  if (!items.length) return <p className="text-sm text-encre/50">Aucun devoir reçu pour l'instant.</p>;
  return <div className="space-y-3">{items.map((h) => <HwCard key={h.id} h={h} />)}</div>;
}

function HwCard({ h }: { h: any }) {
  const [open, setOpen] = useState(h.status === "SUBMITTED");
  const [feedbackText, setFeedbackText] = useState(h.feedbackText || "");
  const [grade, setGrade] = useState(h.grade || "");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function send() {
    setBusy(true);
    let feedbackAudioUrl: string | undefined;
    if (audioBlob) feedbackAudioUrl = await uploadBlob(audioBlob, `retro-${Date.now()}.webm`);
    await fetch(`/api/homework/${h.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ feedbackText, feedbackAudioUrl, grade }) });
    setBusy(false);
    router.refresh();
  }
  return (
    <div className="card">
      <div className="flex items-center justify-between gap-2">
        <p className="font-bold">{h.title} {h.unitRef && <span className="chip-gray ml-1">{h.unitRef}</span>}</p>
        <span className={h.status === "RETURNED" ? "chip-green" : "chip-amber"}>{h.status === "RETURNED" ? "Corrigé" : "À corriger"}</span>
      </div>
      <p className="text-sm text-encre/50">de {h.learner.name} · {fmt(h.createdAt)}</p>
      {h.text && <p className="mt-2 whitespace-pre-wrap rounded-xl bg-neige p-3 text-sm">{h.text}</p>}
      {h.audioUrl && <audio controls src={h.audioUrl} className="mt-2 h-9 w-full" />}
      {h.fileUrl && <a href={h.fileUrl} className="mt-2 inline-block text-sm font-semibold text-bleu underline">📎 Fichier joint</a>}
      {open ? (
        <div className="mt-3 space-y-2 border-t border-givre pt-3">
          <textarea className="field min-h-[90px]" placeholder="Ta correction, tes explications…" value={feedbackText} onChange={(e) => setFeedbackText(e.target.value)} />
          <div className="flex flex-wrap items-center gap-3">
            <input className="field w-40" placeholder="Note (ex.: B+, 8/10)" value={grade} onChange={(e) => setGrade(e.target.value)} />
            <Recorder onReady={(b) => setAudioBlob(b)} label="Rétroaction audio" />
          </div>
          <button onClick={send} disabled={busy} className="btn-accent btn-sm">{busy ? "Envoi…" : "Retourner la correction"}</button>
        </div>
      ) : (
        <button onClick={() => setOpen(true)} className="btn-ghost btn-sm mt-3">{h.status === "RETURNED" ? "Modifier la rétroaction" : "Corriger"}</button>
      )}
    </div>
  );
}

function Questions({ items }: { items: any[] }) {
  if (!items.length) return <p className="text-sm text-encre/50">Aucune question d'élève pour l'instant.</p>;
  return (
    <div className="space-y-2">
      {items.map((t) => (
        <Link key={t.id} href={`/messages/${t.id}`} className="card block transition hover:border-bleu">
          <p className="font-bold">{t.subject}</p>
          <p className="text-sm text-encre/60">de {t.learner.name}</p>
          {t.messages[0] && <p className="mt-1 truncate text-sm text-encre/50">{t.messages[0].body || "🎙️ audio"}</p>}
        </Link>
      ))}
    </div>
  );
}
