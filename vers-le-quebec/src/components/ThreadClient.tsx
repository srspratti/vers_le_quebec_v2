"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Recorder, { uploadBlob } from "@/components/Recorder";

export default function ThreadClient({ threadId, subject, other, me }: { threadId: string; subject: string; other: string; me: string }) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  async function load() {
    const res = await fetch(`/api/threads/${threadId}/messages`);
    if (res.ok) setMessages((await res.json()).messages || []);
  }
  useEffect(() => {
    load();
    const t = setInterval(load, 6000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId]);

  async function send() {
    if ((!input.trim() && !audioBlob) || busy) return;
    setBusy(true);
    let audioUrl: string | undefined;
    if (audioBlob) audioUrl = await uploadBlob(audioBlob, `msg-${Date.now()}.webm`);
    await fetch(`/api/threads/${threadId}/messages`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ body: input.trim(), audioUrl }) });
    setInput(""); setAudioBlob(null); setBusy(false);
    load();
    setTimeout(() => bottom.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col space-y-3">
      <Link href="/messages" className="text-sm font-semibold text-bleu">← Messages</Link>
      <h1 className="text-xl font-bold text-bleu">{subject}</h1>
      <p className="text-sm text-encre/50">avec {other}</p>
      <div className="min-h-[40vh] space-y-2">
        {messages.map((m) => (
          <div key={m.id} className={`max-w-[85%] rounded-2xl p-3 text-sm ${m.senderId === me ? "ml-auto bg-bleu text-white" : "card"}`}>
            {m.body && <p className="whitespace-pre-wrap">{m.body}</p>}
            {m.audioUrl && <audio controls src={m.audioUrl} className="mt-1 h-9 w-full" />}
          </div>
        ))}
        <div ref={bottom} />
      </div>
      <div className="card space-y-2">
        <textarea className="field min-h-[60px]" placeholder="Ta réponse…" value={input} onChange={(e) => setInput(e.target.value)} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Recorder onReady={(b) => setAudioBlob(b)} label="Réponse audio" />
          <button onClick={send} disabled={busy} className="btn-accent btn-sm">{busy ? "Envoi…" : "Envoyer"}</button>
        </div>
      </div>
    </div>
  );
}
