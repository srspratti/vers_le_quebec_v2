"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const GOALS = [5, 15, 30, 45];

export default function SettingsClient({ user }: { user: any }) {
  const [name, setName] = useState(user.name);
  const [dialect, setDialect] = useState<"QC" | "FR" | "BOTH">(user.dialect);
  const [level, setLevel] = useState(user.level || "A1");
  const [dailyGoalMin, setGoal] = useState(user.dailyGoalMin || 15);
  const [saved, setSaved] = useState(false);
  const router = useRouter();

  async function save() {
    await fetch("/api/settings", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, dialect, level, dailyGoalMin }) });
    setSaved(true);
    router.refresh();
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold text-bleu">Réglages</h1>
      <div className="card space-y-4">
        <div><label>Nom</label><input className="field mt-1" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div>
          <label>Accent cible</label>
          <p className="text-xs text-encre/50">Change l'API phonétique affichée, l'accent de Léa et les suggestions d'immersion.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button onClick={() => setDialect("QC")} className={`btn-sm ${dialect === "QC" ? "btn-primary" : "btn-ghost"}`}>⚜ Québécois</button>
            <button onClick={() => setDialect("FR")} className={`btn-sm ${dialect === "FR" ? "btn-primary" : "btn-ghost"}`}>🇫🇷 Européen</button>
            <button onClick={() => setDialect("BOTH")} className={`btn-sm ${dialect === "BOTH" ? "btn-primary" : "btn-ghost"}`}>🌍 Les deux</button>
          </div>
        </div>
        <div>
          <label>Niveau (CECR)</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {LEVELS.map((l) => <button key={l} onClick={() => setLevel(l)} className={`btn-sm ${level === l ? "btn-primary" : "btn-ghost"}`}>{l}</button>)}
          </div>
        </div>
        <div>
          <label>Objectif quotidien</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {GOALS.map((g) => <button key={g} onClick={() => setGoal(g)} className={`btn-sm ${dailyGoalMin === g ? "btn-primary" : "btn-ghost"}`}>{g} min</button>)}
          </div>
        </div>
        <button onClick={save} className="btn-accent">{saved ? "Enregistré ✓" : "Enregistrer"}</button>
      </div>
      <div className="card space-y-2">
        <p className="font-bold">Contribuer à la communauté</p>
        <div className="flex flex-wrap gap-2">
          <Link href="/teach" className="btn-ghost btn-sm">🧑‍🏫 {user.hasTeacherProfile ? "Mon espace prof" : "Devenir prof"}</Link>
          <Link href="/speak" className="btn-ghost btn-sm">📞 {user.hasSpeakerProfile ? "Mon espace locuteur" : "Devenir locuteur"}</Link>
        </div>
      </div>
      <a href="/api/auth/signout" className="btn-ghost btn-sm">Se déconnecter</a>
    </div>
  );
}
