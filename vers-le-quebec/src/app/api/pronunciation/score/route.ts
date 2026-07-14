import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";
import { saveUpload } from "@/lib/storage";
import { analyzePronunciation } from "@/lib/ai";
import { awardXp, XP } from "@/lib/gamify";

/**
 * Analyse de prononciation — échelle à trois niveaux :
 *  1. MFA_SERVICE_URL défini → alignement forcé réel (ton service FastAPI + Montreal Forced Aligner).
 *  2. Sinon, clé Anthropic + transcript (Web Speech) → coaching Claude (flux hérité de Bilingue).
 *  3. Sinon → analyse simulée déterministe avec conseils phonétiques québécois.
 * Chaque essai est persisté (modèle Recording de Bilingue), audio via storage.ts (local ou S3).
 */
export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const fd = await req.formData();
  const text = String(fd.get("text") || "");
  const audio = fd.get("audio") as File | null;
  const transcript = (fd.get("transcript") as string) || undefined;
  const targetIpa = (fd.get("targetIpa") as string) || null;
  if (!text || !audio) return json({ error: "Texte et audio requis." }, 400);

  let audioUrl = "";
  try { audioUrl = await saveUpload(audio); } catch { audioUrl = "(audio non stocké)"; }

  let result: any = null;

  // Niveau 1 — service MFA
  const svc = process.env.MFA_SERVICE_URL;
  if (svc) {
    try {
      const out = new FormData();
      out.append("text", text);
      out.append("audio", audio);
      out.append("dialect", user.dialect);
      const res = await fetch(`${svc.replace(/\/$/, "")}/score`, { method: "POST", body: out });
      if (res.ok) result = { mode: "mfa", ...(await res.json()) };
    } catch {}
  }

  // Niveau 2 — Claude + transcript
  if (!result) {
    const fb = await analyzePronunciation({ phrase: text, targetIpa, dialect: user.dialect as any, transcript });
    if (fb) {
      result = {
        mode: "claude",
        score: fb.scorePct,
        tips: fb.notes.map((n) => ({ phoneme: n.kind === "good" ? "✓" : n.kind === "warn" ? "⚠" : "💡", tip: n.text, hit: n.kind === "good" })),
        transcript,
      };
    }
  }

  // Niveau 3 — analyse simulée déterministe
  if (!result) {
    let h = 0;
    for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 1000;
    const base = 68 + (h % 27);
    const score = Math.min(96, base + Math.min(8, Math.round(audio.size / 40000)));
    const tips: { phoneme: string; tip: string; hit: boolean }[] = [];
    const t = text.toLowerCase();
    if (/t[iuy]|d[iuy]/.test(t)) tips.push({ phoneme: "t͡s / d͡z", tip: "Affrication québécoise : « ti/tu » → [t͡s], « di/du » → [d͡z]. Petit → pet͡si.", hit: score > 80 });
    if (/i(?=[bcdfgjklmnpqrstvz])/.test(t)) tips.push({ phoneme: "ɪ", tip: "Voyelle relâchée en syllabe fermée : vite, ville → [ɪ].", hit: score > 75 });
    if (/â|pâ|gâ/.test(t)) tips.push({ phoneme: "ɑː", tip: "Le â postérieur long : pâte ≠ patte.", hit: score > 78 });
    if (/r/.test(t)) tips.push({ phoneme: "ʁ", tip: "R uvulaire standard à Montréal.", hit: score > 70 });
    if (tips.length === 0) tips.push({ phoneme: "prosodie", tip: "Le français d'ici allonge la voyelle finale du groupe rythmique.", hit: score > 80 });
    result = {
      mode: "simulé", score,
      words: text.split(/\s+/).map((w, idx) => ({ word: w, score: Math.max(55, Math.min(98, score + ((idx * 7 + h) % 15) - 7)) })),
      tips,
      note: "Analyse simulée (ni MFA_SERVICE_URL ni transcript+clé IA). Voir le README pour brancher le vrai pipeline.",
    };
  }

  await prisma.recording.create({
    data: {
      userId: user.id, phrase: text, targetIpa, dialect: user.dialect as any,
      audioUrl, scorePct: result.score ?? null, feedback: result.tips ?? null, feedbackVia: "AI",
    },
  });
  await awardXp(user.id, XP.PRONUNCIATION);
  return json(result);
}
