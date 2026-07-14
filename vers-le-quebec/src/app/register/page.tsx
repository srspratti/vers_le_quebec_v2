"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit() {
    setBusy(true); setErr("");
    const res = await fetch("/api/register", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, email, password }) });
    if (!res.ok) { setErr((await res.json()).error || "Erreur."); setBusy(false); return; }
    await signIn("credentials", { email, password, redirect: false });
    router.push("/onboarding"); router.refresh();
  }

  return (
    <div className="mx-auto max-w-sm space-y-4 py-10">
      <h1 className="text-2xl font-bold text-bleu">Créer un compte</h1>
      <div className="card space-y-3">
        <div><label>Nom</label><input className="field mt-1" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div><label>Courriel</label><input className="field mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label>Mot de passe (8+ caractères)</label><input className="field mt-1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button onClick={submit} disabled={busy} className="btn-accent w-full">{busy ? "Création…" : "Commencer à apprendre"}</button>
      </div>
      <p className="text-xs text-encre/50">Tu veux enseigner ou offrir des appels de pratique? Crée ton compte, puis active ton profil dans Réglages.</p>
    </div>
  );
}
