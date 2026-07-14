import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WEEKDAYS_FR, minToHHMM } from "@/lib/mtl";
import BookingWidget from "@/components/BookingWidget";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function TeacherPage({ params }: { params: { id: string } }) {
  await requireUser();
  const t = await prisma.teacherProfile.findUnique({ where: { id: params.id }, include: { user: true, availability: { orderBy: [{ weekday: "asc" }, { startMinute: "asc" }] } } });
  if (!t) notFound();
  return (
    <div className="space-y-5">
      <Link href="/teachers" className="text-sm font-semibold text-bleu">← Tous les profs</Link>
      <div className="card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-bleu">{t.user.name} {t.verified && "✅"}</h1>
            <p className="text-encre/70">{t.headline}</p>
          </div>
          <div className="text-right">
            <p className="font-display text-2xl font-bold text-erable">{t.hourlyRateCad} $/h</p>
            <p className="text-xs text-encre/50">Essai 30 min : {t.trialRateCad} $</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-encre/70">{t.bio}</p>
        <p className="mt-2 text-sm text-encre/50">⭐ {t.rating.toFixed(1)} ({t.ratingCount} avis) · {t.yearsExperience} ans d'expérience</p>
        <div className="mt-2 flex flex-wrap gap-1">{t.specialties.map((s) => <span key={s} className="chip-blue">{s}</span>)}</div>
        <div className="mt-3 border-t border-givre pt-3 text-sm text-encre/60">
          <p className="font-semibold">Horaire type (heure de Montréal) :</p>
          <p>{t.availability.map((a) => `${WEEKDAYS_FR[a.weekday]} ${minToHHMM(a.startMinute)}–${minToHHMM(a.endMinute)}`).join(" · ") || "À déterminer"}</p>
        </div>
      </div>
      <BookingWidget teacherProfileId={t.id} hourlyRate={t.hourlyRateCad} trialRate={t.trialRateCad} teacherName={t.user.name} />
      <div className="flex flex-wrap gap-2">
        <Link href={`/homework?teacher=${t.userId}`} className="btn-ghost btn-sm">📝 Lui soumettre un devoir</Link>
        <Link href={`/messages?teacher=${t.userId}`} className="btn-ghost btn-sm">💬 Lui poser une question</Link>
      </div>
    </div>
  );
}
