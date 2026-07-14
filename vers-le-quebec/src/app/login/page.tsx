"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit() {
    setBusy(true); setErr("");
    const res = await signIn("credentials", { email, password, redirect: false });
    setBusy(false);
    if (res?.error) setErr("Courriel ou mot de passe incorrect.");
    else { router.push("/dashboard"); router.refresh(); }
  }

  return (
    <div className="mx-auto max-w-sm space-y-4 py-10">
      <h1 className="text-2xl font-bold text-bleu">Connexion</h1>
      <div className="card space-y-3">
        <div><label>Courriel</label><input className="field mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label>Mot de passe</label><input className="field mt-1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} /></div>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button onClick={submit} disabled={busy} className="btn-primary w-full">{busy ? "Connexion…" : "Se connecter"}</button>
      </div>
      <p className="text-sm text-encre/60">Pas de compte? <Link href="/register" className="font-semibold text-bleu">Inscris-toi</Link></p>
      <p className="text-xs text-encre/40">Comptes démo : apprenant@ · prof@ · prof2@ · prof3@ · prof4@ · locuteur@demo.ca — mot de passe : demo1234</p>
    </div>
  );
}
