"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewThread({ teachers, preselect }: { teachers: { id: string; name: string }[]; preselect: string }) {
  const [open, setOpen] = useState(!!preselect);
  const [teacherId, setTeacherId] = useState(preselect || teachers[0]?.id || "");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function create() {
    if (!teacherId || !subject || !body) return;
    setBusy(true);
    const res = await fetch("/api/threads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ teacherId, subject, body }) });
    setBusy(false);
    if (res.ok) {
      const { thread } = await res.json();
      router.push(`/messages/${thread.id}`);
    }
  }

  if (teachers.length === 0) return null;
  if (!open) return <button onClick={() => setOpen(true)} className="btn-accent btn-sm">+ Poser une question à un prof</button>;
  return (
    <div className="card space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label>Prof</label>
          <select className="field mt-1" value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div><label>Sujet</label><input className="field mt-1" placeholder="ex.: subjonctif après « bien que »?" value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
      </div>
      <textarea className="field min-h-[90px]" placeholder="Ta question…" value={body} onChange={(e) => setBody(e.target.value)} />
      <div className="flex gap-2">
        <button onClick={create} disabled={busy} className="btn-primary btn-sm">{busy ? "Envoi…" : "Envoyer"}</button>
        <button onClick={() => setOpen(false)} className="btn-ghost btn-sm">Annuler</button>
      </div>
    </div>
  );
}
