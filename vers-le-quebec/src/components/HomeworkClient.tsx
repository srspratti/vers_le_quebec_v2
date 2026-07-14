"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Recorder, { uploadBlob } from "@/components/Recorder";

export default function HomeworkClient({ teachers, initial, preselect }: { teachers: { id: string; name: string }[]; initial: any[]; preselect: string }) {
  const router = useRouter();
  const [teacherId, setTeacherId] = useState(preselect || teachers[0]?.id || "");
  const [title, setTitle] = useState("");
  const [unitRef, setUnitRef] = useState("");
  const [text, setText] = useState("");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function submit() {
    if (!teacherId || !title) { setMsg("Choisis un prof et donne un titre."); return; }
    setBusy(true); setMsg("");
    try {
      let audioUrl: string | undefined, fileUrl: string | undefined;
      if (audioBlob) audioUrl = await uploadBlob(audioBlob, `devoir-${Date.now()}.webm`);
      if (file) {
        const fd = new FormData(); fd.append("file", file);
        const r = await fetch("/api/upload", { method: "POST", body: fd });
        fileUrl = (await r.json()).url;
      }
      const res = await fetch("/api/homework", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ teacherId, title, unitRef, text, audioUrl, fileUrl }) });
      if (!res.ok) { setMsg((await res.json()).error || "Erreur."); setBusy(false); return; }
      setTitle(""); setUnitRef(""); setText(""); setAudioBlob(null); setFile(null);
      setMsg("Devoir envoyé! Ton prof te répondra ici.");
      router.refresh();
    } catch { setMsg("Erreur de téléversement."); }
    setBusy(false);
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-bleu">Devoirs</h1>
      <div className="card space-y-3">
        <h2 className="font-bold">Soumettre à un prof</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label>Prof</label>
            <select className="field mt-1" value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div><label>Unité / sujet (facultatif)</label><input className="field mt-1" placeholder="ex.: Unité 11" value={unitRef} onChange={(e) => setUnitRef(e.target.value)} /></div>
        </div>
        <div><label>Titre</label><input className="field mt-1" placeholder="ex.: Ma fin de semaine au passé composé" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div><label>Texte (facultatif)</label><textarea className="field mt-1 min-h-[110px]" placeholder="Colle ton texte à corriger…" value={text} onChange={(e) => setText(e.target.value)} /></div>
        <div><label>Audio (facultatif)</label><div className="mt-1"><Recorder onReady={(b) => setAudioBlob(b)} label="Enregistrer ma lecture" /></div></div>
        <div><label>Fichier (facultatif)</label><input type="file" className="mt-1 block text-sm" onChange={(e) => setFile(e.target.files?.[0] || null)} /></div>
        {msg && <p className="text-sm font-semibold text-bleu">{msg}</p>}
        <button onClick={submit} disabled={busy} className="btn-accent">{busy ? "Envoi…" : "Envoyer le devoir"}</button>
      </div>

      <div className="space-y-3">
        <h2 className="font-bold">Mes soumissions</h2>
        {initial.length === 0 && <p className="text-sm text-encre/50">Rien pour l'instant. Ton premier devoir corrigé apparaîtra ici.</p>}
        {initial.map((h) => (
          <div key={h.id} className="card">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold">{h.title} {h.unitRef && <span className="chip-gray ml-1">{h.unitRef}</span>}</p>
              <span className={h.status === "RETURNED" ? "chip-green" : "chip-amber"}>{h.status === "RETURNED" ? "Corrigé ✓" : "En attente"}</span>
            </div>
            <p className="text-sm text-encre/50">à {h.teacher.name}</p>
            {h.text && <p className="mt-2 whitespace-pre-wrap rounded-xl bg-neige p-3 text-sm">{h.text}</p>}
            {h.audioUrl && <audio controls src={h.audioUrl} className="mt-2 h-9 w-full" />}
            {h.fileUrl && <a href={h.fileUrl} className="mt-2 inline-block text-sm font-semibold text-bleu underline">📎 Fichier joint</a>}
            {h.status === "RETURNED" && (
              <div className="mt-3 rounded-xl border border-sapin/30 bg-sapin/5 p-3">
                <p className="text-sm font-bold text-sapin">Rétroaction {h.grade && `· ${h.grade}`}</p>
                {h.feedbackText && <p className="mt-1 whitespace-pre-wrap text-sm">{h.feedbackText}</p>}
                {h.feedbackAudioUrl && <audio controls src={h.feedbackAudioUrl} className="mt-2 h-9 w-full" />}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
