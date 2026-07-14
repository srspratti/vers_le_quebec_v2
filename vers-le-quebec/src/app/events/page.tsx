import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fmtMtl } from "@/lib/mtl";
import RsvpButton from "@/components/RsvpButton";

export const dynamic = "force-dynamic";

export default async function Events() {
  const user = await requireUser();
  const events = await prisma.event.findMany({
    where: { startsAt: { gte: new Date() } },
    orderBy: { startsAt: "asc" },
    include: { rsvps: true },
  });
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-bleu">Rencontres</h1>
        <p className="text-encre/60">Pratique en vrai : cafés-causette, ateliers et soirées, à Montréal et en ligne.</p>
      </div>
      <div className="space-y-3">
        {events.length === 0 && <p className="text-sm text-encre/50">Aucune rencontre à l'horaire pour l'instant.</p>}
        {events.map((e) => {
          const going = e.rsvps.some((r) => r.userId === user.id);
          return (
            <div key={e.id} className="card flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold">{e.title}</p>
                <p className="text-sm text-encre/60">📍 {e.location}</p>
                <p className="mt-1 text-xs text-encre/50">{fmtMtl(e.startsAt)} · {e.dialect === "QC" ? "⚜ QC" : e.dialect === "FR" ? "🇫🇷 FR" : "🌍"} · {e.level} · {e.rsvps.length}/{e.capacity} inscrits</p>
              </div>
              <RsvpButton eventId={e.id} going={going} full={e.rsvps.length >= e.capacity} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
