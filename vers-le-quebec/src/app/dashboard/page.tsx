import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { fmtMtl } from "@/lib/mtl";

export const dynamic = "force-dynamic";

const TOOLS = [
  ["/learn", "📚", "Parcours A1 → B2", "24 unités : vocabulaire, grammaire, dialogues"],
  ["/flashcards", "🃏", "Révision espacée", "Tes cartes dues aujourd'hui (FSRS)"],
  ["/listening", "👂", "Écoute", "Ombrage, paires minimales, dictées"],
  ["/pronunciation", "🎙️", "Prononciation", "Enregistre-toi et fais analyser"],
  ["/conjugation", "🔁", "Conjugaison", "Passé composé, VANDERTRAMP, tables"],
  ["/grammar/prepositions", "🧭", "Prépositions", "à / de, géographie, expressions"],
  ["/quiz", "❓", "Quiz éclair", "10 questions sur ton vocabulaire"],
  ["/tutor", "🤖", "Tuteur IA", "Jase en français, corrections en direct"],
  ["/teachers", "🧑‍🏫", "Profs", "Réserve une séance en direct"],
  ["/practice", "📞", "Appels de pratique", "Des Québécois en ligne maintenant"],
  ["/homework", "📝", "Devoirs", "Soumets un texte ou un audio à un prof"],
  ["/messages", "💬", "Questions aux profs", "Pose ta question, reçois une réponse"],
  ["/compare", "⇄", "Québec ⇄ France", "Le même sens, deux façons de le dire"],
  ["/immersion", "🎧", "Immersion", "Musique et vidéos selon ton accent cible"],
  ["/library", "📚", "Bibliothèque", "Dictionnaires et références essentielles"],
  ["/events", "🍁", "Rencontres", "Cafés-causette et ateliers, RSVP en un clic"],
];

export default async function Dashboard() {
  const user = await requireUser();
  if (!user.onboarded) redirect("/onboarding");
  const now = new Date();
  const [due, unitCount, doneUnits, nextBooking] = await Promise.all([
    prisma.card.count({ where: { userId: user.id, due: { lte: now } } }),
    prisma.unit.count(),
    prisma.progress.count({ where: { userId: user.id, key: { startsWith: "unit:" } } }),
    prisma.sessionBooking.findFirst({
      where: { learnerId: user.id, status: "CONFIRMED", endsAt: { gte: now } },
      orderBy: { startsAt: "asc" },
      include: { teacher: { include: { user: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-bleu">Salut, {user.name.split(" ")[0]}! 👋</h1>
        <p className="text-encre/60">
          <span className="chip-amber mr-2">🔥 {user.streak} jour{user.streak > 1 ? "s" : ""}</span>
          <span className="chip-blue mr-2">⭐ {user.xp} XP</span>
          <span className="chip-gray">{user.dialect === "QC" ? "⚜ Québécois" : user.dialect === "FR" ? "🇫🇷 Européen" : "🌍 Les deux"} · {user.level}</span>
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card"><p className="text-3xl font-display font-bold text-erable">{due}</p><p className="text-sm text-encre/60">cartes à réviser</p>{due > 0 && <Link href="/flashcards" className="text-sm font-semibold text-bleu">Réviser →</Link>}</div>
        <div className="card"><p className="text-3xl font-display font-bold text-bleu">{doneUnits}/{unitCount}</p><p className="text-sm text-encre/60">unités complétées</p></div>
        <div className="card">
          {nextBooking ? (
            <>
              <p className="font-bold">Prochaine séance</p>
              <p className="text-sm text-encre/70">{fmtMtl(nextBooking.startsAt)} avec {nextBooking.teacher.user.name}</p>
              <Link href="/sessions" className="text-sm font-semibold text-bleu">Mes séances →</Link>
            </>
          ) : (
            <>
              <p className="font-bold">Aucune séance prévue</p>
              <Link href="/teachers" className="text-sm font-semibold text-bleu">Trouver un prof →</Link>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map(([href, icon, title, desc]) => (
          <Link key={href} href={href} className="card transition hover:border-bleu">
            <p className="text-xl">{icon}</p>
            <p className="mt-1 font-bold">{title}</p>
            <p className="text-sm text-encre/60">{desc}</p>
          </Link>
        ))}
      </div>

      {(user.hasTeacherProfile || user.hasSpeakerProfile) && (
        <div className="flex flex-wrap gap-3">
          {user.hasTeacherProfile && <Link href="/teach" className="btn-primary">🧑‍🏫 Espace prof</Link>}
          {user.hasSpeakerProfile && <Link href="/speak" className="btn-primary">📞 Espace locuteur</Link>}
        </div>
      )}
    </div>
  );
}
