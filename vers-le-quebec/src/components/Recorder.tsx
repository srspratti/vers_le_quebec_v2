"use client";
import { useRef, useState } from "react";

export default function Recorder({ onReady, onStart, label = "Enregistrer" }: { onReady: (blob: Blob, localUrl: string) => void; onStart?: () => void; label?: string }) {
  const [rec, setRec] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const mr = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  async function start() {
    setErr("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const m = new MediaRecorder(stream);
      chunks.current = [];
      m.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      m.onstop = () => {
        const blob = new Blob(chunks.current, { type: m.mimeType || "audio/webm" });
        const u = URL.createObjectURL(blob);
        setUrl(u);
        onReady(blob, u);
        stream.getTracks().forEach((t) => t.stop());
      };
      m.start();
      mr.current = m;
      setRec(true);
      onStart?.();
    } catch {
      setErr("Micro refusé ou indisponible. Vérifie les permissions du navigateur.");
    }
  }
  function stop() { mr.current?.stop(); setRec(false); }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {!rec ? (
        <button type="button" onClick={start} className="btn-accent btn-sm">🎙️ {label}</button>
      ) : (
        <button type="button" onClick={stop} className="btn-primary btn-sm animate-pulse">⏹ Arrêter</button>
      )}
      {url && <audio controls src={url} className="h-9 max-w-full" />}
      {err && <p className="text-sm text-red-600">{err}</p>}
    </div>
  );
}

export async function uploadBlob(blob: Blob, filename: string): Promise<string> {
  const fd = new FormData();
  fd.append("file", new File([blob], filename, { type: blob.type }));
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  if (!res.ok) throw new Error("Téléversement échoué");
  const data = await res.json();
  return data.url as string;
}
