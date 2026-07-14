"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import CallRoom from "@/components/CallRoom";

export default function CallPage() {
  const { room } = useParams<{ room: string }>();
  const sp = useSearchParams();
  const router = useRouter();
  const callId = sp.get("call");
  const isInitiator = sp.get("init") === "1";
  const [info, setInfo] = useState<any>(null);
  const [ended, setEnded] = useState<number | null>(null);
  const [rated, setRated] = useState(false);

  useEffect(() => {
    if (callId) fetch(`/api/calls/${callId}`).then((r) => r.json()).then((d) => setInfo(d.call || null));
  }, [callId]);

  async function onHangup(durationSec: number) {
    if (callId) {
      await fetch(`/api/calls/${callId}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "end", durationSec }) });
      setEnded(durationSec);
    } else {
      router.push("/sessions");
    }
  }
  async function rate(r: number) {
    if (!callId) return;
    await fetch(`/api/calls/${callId}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "rate", rating: r }) });
    setRated(true);
    setTimeout(() => router.push("/practice"), 900);
  }

  if (ended !== null) {
    return (
      <div className="card mx-auto max-w-sm space-y-4 text-center">
        <p className="text-3xl">🙌</p>
        <p className="font-bold">Bel appel! {Math.floor(ended / 60)} min {ended % 60} s de vrai français.</p>
        {!rated ? (
          <>
            <p className="text-sm text-encre/60">Comment c'était?</p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((r) => <button key={r} onClick={() => rate(r)} className="text-2xl transition hover:scale-110">{"⭐"}</button>)}
            </div>
            <p className="text-xs text-encre/40">1 à 5 étoiles, de gauche à droite</p>
          </>
        ) : <p className="text-sm font-semibold text-sapin">Merci! ✓</p>}
        <button onClick={() => router.push("/practice")} className="btn-ghost btn-sm">Retour</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-3">
      <h1 className="text-xl font-bold text-bleu">{info ? `Appel avec ${isInitiator ? info.speaker : info.learner}` : "Séance en direct"}</h1>
      <CallRoom room={room} isInitiator={isInitiator} maxMinutes={info?.maxMinutes ?? null} onHangup={onHangup} />
    </div>
  );
}
