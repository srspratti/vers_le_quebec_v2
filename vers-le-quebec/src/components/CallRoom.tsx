"use client";
import { useEffect, useRef, useState } from "react";

const ICE: RTCConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }],
};

export default function CallRoom({ room, isInitiator, maxMinutes, onHangup }: {
  room: string; isInitiator: boolean; maxMinutes?: number | null; onHangup: (durationSec: number) => void;
}) {
  const [status, setStatus] = useState("Connexion…");
  const [muted, setMuted] = useState(false);
  const [videoOn, setVideoOn] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const pc = useRef<RTCPeerConnection | null>(null);
  const localStream = useRef<MediaStream | null>(null);
  const remoteAudio = useRef<HTMLAudioElement>(null);
  const remoteVideo = useRef<HTMLVideoElement>(null);
  const localVideo = useRef<HTMLVideoElement>(null);
  const seen = useRef<Set<string>>(new Set());
  const after = useRef<string>(new Date(Date.now() - 60000).toISOString());
  const startTs = useRef<number>(Date.now());
  const stopped = useRef(false);

  async function post(kind: string, payload: any) {
    await fetch(`/api/rtc/${room}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind, payload: JSON.stringify(payload) }) });
  }

  useEffect(() => {
    let pollTimer: any, tickTimer: any;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        localStream.current = stream;
        let ice: RTCConfiguration = ICE;
        try {
          const cfg = await fetch("/api/rtc/config");
          if (cfg.ok) {
            const d = await cfg.json();
            if (Array.isArray(d.iceServers) && d.iceServers.length) ice = { iceServers: d.iceServers };
          }
        } catch {}
        const conn = new RTCPeerConnection(ice);
        pc.current = conn;
        stream.getTracks().forEach((t) => conn.addTrack(t, stream));
        conn.ontrack = (e) => {
          const [rs] = e.streams;
          if (remoteAudio.current) remoteAudio.current.srcObject = rs;
          if (remoteVideo.current) remoteVideo.current.srcObject = rs;
        };
        conn.onicecandidate = (e) => { if (e.candidate) post("ICE", e.candidate.toJSON()); };
        conn.onconnectionstatechange = () => {
          const s = conn.connectionState;
          if (s === "connected") setStatus("En ligne");
          else if (s === "connecting") setStatus("Connexion…");
          else if (s === "disconnected" || s === "failed") setStatus("Connexion perdue — on réessaie…");
        };
        if (isInitiator) {
          const offer = await conn.createOffer();
          await conn.setLocalDescription(offer);
          await post("OFFER", offer);
        }
        pollTimer = setInterval(async () => {
          try {
            const res = await fetch(`/api/rtc/${room}?after=${encodeURIComponent(after.current)}`);
            if (!res.ok) return;
            const data = await res.json();
            for (const s of data.signals || []) {
              if (seen.current.has(s.id)) continue;
              seen.current.add(s.id);
              after.current = s.createdAt;
              const payload = JSON.parse(s.payload);
              if (s.kind === "OFFER" && !isInitiator) {
                await conn.setRemoteDescription(payload);
                const answer = await conn.createAnswer();
                await conn.setLocalDescription(answer);
                await post("ANSWER", answer);
              } else if (s.kind === "ANSWER" && isInitiator && !conn.currentRemoteDescription) {
                await conn.setRemoteDescription(payload);
              } else if (s.kind === "ICE") {
                try { await conn.addIceCandidate(payload); } catch {}
              } else if (s.kind === "BYE") {
                hangup(true);
              }
            }
          } catch {}
        }, 1500);
        tickTimer = setInterval(() => setElapsed(Math.floor((Date.now() - startTs.current) / 1000)), 1000);
      } catch {
        setStatus("Micro refusé — impossible de démarrer l'appel.");
      }
    })();
    return () => { clearInterval(pollTimer); clearInterval(tickTimer); cleanup(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function cleanup() {
    pc.current?.close();
    localStream.current?.getTracks().forEach((t) => t.stop());
  }
  function hangup(remote = false) {
    if (stopped.current) return;
    stopped.current = true;
    if (!remote) post("BYE", {});
    cleanup();
    onHangup(Math.floor((Date.now() - startTs.current) / 1000));
  }
  function toggleMute() {
    const t = localStream.current?.getAudioTracks()[0];
    if (t) { t.enabled = muted; setMuted(!muted); }
  }
  async function toggleVideo() {
    if (!videoOn) {
      try {
        const vs = await navigator.mediaDevices.getUserMedia({ video: true });
        const track = vs.getVideoTracks()[0];
        localStream.current?.addTrack(track);
        pc.current?.addTrack(track, localStream.current!);
        if (localVideo.current) localVideo.current.srcObject = new MediaStream([track]);
        setVideoOn(true);
        if (isInitiator && pc.current) {
          const offer = await pc.current.createOffer();
          await pc.current.setLocalDescription(offer);
          await post("OFFER", offer);
        }
      } catch {}
    }
  }

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");
  const overCap = maxMinutes ? elapsed >= maxMinutes * 60 : false;

  return (
    <div className="card space-y-4 text-center">
      <p className="text-sm font-semibold text-encre/60">{status}</p>
      <p className={`font-ipa text-4xl ${overCap ? "text-erable" : "text-bleu"}`}>{mm}:{ss}</p>
      {maxMinutes ? <p className="text-xs text-encre/50">Objectif : {maxMinutes} min {overCap && "— atteint! Continuez si ça vous tente."}</p> : <p className="text-xs text-encre/50">Durée libre</p>}
      <audio ref={remoteAudio} autoPlay />
      <div className="flex justify-center gap-3">
        <video ref={localVideo} autoPlay muted playsInline className={`w-28 rounded-xl border border-givre ${videoOn ? "" : "hidden"}`} />
        <video ref={remoteVideo} autoPlay playsInline className="w-40 rounded-xl border border-givre empty:hidden" />
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={toggleMute} className="btn-ghost btn-sm">{muted ? "🔇 Micro fermé" : "🎙️ Micro ouvert"}</button>
        {!videoOn && <button onClick={toggleVideo} className="btn-ghost btn-sm">📷 Activer la caméra</button>}
        <button onClick={() => hangup(false)} className="btn btn-sm bg-red-600 text-white hover:bg-red-700">📴 Raccrocher</button>
      </div>
      <p className="text-xs text-encre/40">Appel pair-à-pair chiffré (WebRTC). Sur certains réseaux d'entreprise, un serveur TURN peut être requis — voir le README.</p>
    </div>
  );
}
