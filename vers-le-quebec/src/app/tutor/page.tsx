"use client";
import { useEffect, useRef, useState } from "react";
import Tts from "@/components/Tts";
import { SCENARIOS } from "@/data/scenarios";

type Msg = { role: string; content: string; translation?: string | null };

export default function Tutor() {
  const [scenario, setScenario] = useState("jasette");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [showTrans, setShowTrans] = useState<Record<number, boolean>>({});
  const bottom = useRef<HTMLDivElement>(null);

  // Reprend la dernière conversation (persistance héritée de Bilingue).
  useEffect(() => {
    fetch("/api/ai/chat").then((r) => r.json()).then((d) => {
      if (d.session && d.session.messages?.length) {
        setSessionId(d.session.id);
        setScenario(d.session.scenario);
        setMessages(d.session.messages.map((m: any) => ({ role: m.role, content: m.content, translation: m.translation })));
      }
    }).catch(() => {});
  }, []);

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || busy) return;
    const next = [...messages, { role: "user", content }];
    setMessages(next); setInput(""); setBusy(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: content, scenario, sessionId: sessionId || undefined }),
      });
      const data = await res.json();
      if (data.sessionId) setSessionId(data.sessionId);
      setMessages([...next, { role: "assistant", content: data.content || data.error || "Hmm, réessaie.", translation: data.translation }]);
    } catch {
      setMessages([...next, { role: "assistant", content: "Petit pépin réseau. Réessaie!" }]);
    }
    setBusy(false);
    setTimeout(() => bottom.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  function reset(sc: string) {
    setScenario(sc); setSessionId(null); setMessages([]); setShowTrans({});
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-bleu">Léa — tuteur IA</h1>
        {messages.length > 0 && <button onClick={() => reset(scenario)} className="btn-ghost btn-sm">+ Nouvelle conversation</button>}
      </div>
      <p className="text-sm text-encre/60">Choisis un scénario et jase : Léa parle ton accent cible, corrige en douceur et traduit sur demande.</p>
      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((s) => (
          <button key={s.key} onClick={() => reset(s.key)} className={`btn-sm ${scenario === s.key ? "btn-primary" : "btn-ghost"}`}>{s.emoji} {s.label}</button>
        ))}
      </div>
      <div className="min-h-[38vh] space-y-3">
        {messages.length === 0 && <p className="text-sm text-encre/40">Écris ton premier message — Léa embarque dans le scénario « {SCENARIOS.find((s) => s.key === scenario)?.label} ».</p>}
        {messages.map((m, i) => (
          <div key={i} className={`max-w-[85%] rounded-2xl p-3 text-sm ${m.role === "user" ? "ml-auto bg-bleu text-white" : "card"}`}>
            <p className="whitespace-pre-wrap">{m.content}</p>
            {m.role === "assistant" && (
              <div className="mt-1 flex items-center gap-3">
                <Tts text={m.content.slice(0, 240)} />
                {m.translation && (
                  <button onClick={() => setShowTrans({ ...showTrans, [i]: !showTrans[i] })} className="text-xs font-semibold text-bleu underline">
                    {showTrans[i] ? "Cacher" : "Traduction"}
                  </button>
                )}
              </div>
            )}
            {m.role === "assistant" && showTrans[i] && m.translation && <p className="mt-1 text-xs text-encre/50">{m.translation}</p>}
          </div>
        ))}
        {busy && <p className="text-sm text-encre/40">Léa écrit…</p>}
        <div ref={bottom} />
      </div>
      <div className="sticky bottom-3 flex gap-2">
        <input className="field" placeholder="Écris en français…" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
        <button onClick={() => send()} disabled={busy} className="btn-accent">Envoyer</button>
      </div>
    </div>
  );
}
