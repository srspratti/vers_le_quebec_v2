import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Teachers() {
  await requireUser();
  const teachers = await prisma.teacherProfile.findMany({ include: { user: true }, orderBy: { rating: "desc" } });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-bleu">Nos profs</h1>
      <p className="text-encre/60">Des séances vidéo en direct, à ton horaire (heure de Montréal). Séance d'essai à prix réduit chez la plupart.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {teachers.map((t) => (
          <Link key={t.id} href={`/teachers/${t.id}`} className="card transition hover:border-bleu">
            <div className="flex items-start justify-between gap-2">
              <p className="font-bold">{t.user.name} {t.verified && <span title="Vérifié">✅</span>}</p>
              <p className="text-sm font-bold text-erable">{t.hourlyRateCad} $/h</p>
            </div>
            <p className="mt-1 text-sm text-encre/70">{t.headline}</p>
            <p className="mt-2 text-sm text-encre/50">⭐ {t.rating.toFixed(1)} ({t.ratingCount}) · Essai {t.trialRateCad} $</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {t.specialties.slice(0, 3).map((s) => <span key={s} className="chip-blue">{s}</span>)}
            </div>
          </Link>
        ))}
      </div>
      <div className="card">
        <p className="font-bold">Tu enseignes le français?</p>
        <p className="text-sm text-encre/60">Fixe ton tarif, ton horaire, et reçois des demandes de séances, des devoirs à corriger et des questions d'élèves.</p>
        <Link href="/teach" className="btn-accent btn-sm mt-2">Devenir prof sur la plateforme</Link>
      </div>
    </div>
  );
}
