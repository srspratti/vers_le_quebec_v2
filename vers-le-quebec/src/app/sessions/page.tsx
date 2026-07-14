import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fmtMtl } from "@/lib/mtl";
import SessionActions from "@/components/SessionActions";
import Link from "next/link";

export const dynamic = "force-dynamic";
const STATUS_FR: Record<string, [string, string]> = {
  REQUESTED: ["Demandée", "chip-amber"], CONFIRMED: ["Confirmée", "chip-green"], DECLINED: ["Refusée", "chip-gray"],
  CANCELLED: ["Annulée", "chip-gray"], COMPLETED: ["Terminée", "chip-blue"],
};

export default async function Sessions() {
  const user = await requireUser();
  const bookings = await prisma.sessionBooking.findMany({
    where: { learnerId: user.id },
    orderBy: { startsAt: "desc" },
    include: { teacher: { include: { user: true } } },
  });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-bleu">Mes séances</h1>
      {bookings.length === 0 && <div className="card"><p>Aucune séance pour l'instant.</p><Link href="/teachers" className="btn-primary btn-sm mt-2">Trouver un prof</Link></div>}
      <div className="space-y-3">
        {bookings.map((b) => {
          const [label, cls] = STATUS_FR[b.status];
          return (
            <div key={b.id} className="card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold">{fmtMtl(b.startsAt)} · {b.durationMin} min</p>
                  <p className="text-sm text-encre/60">avec {b.teacher.user.name}{b.topic ? ` — ${b.topic}` : ""}</p>
                </div>
                <div className="text-right">
                  <span className={cls}>{label}</span>
                  <p className="mt-1 text-sm font-bold text-erable">{b.priceCad} $ {b.paid && "· payé ✓"}</p>
                </div>
              </div>
              <SessionActions booking={{ id: b.id, status: b.status, paid: b.paid, roomName: b.roomName, startsAt: b.startsAt.toISOString(), endsAt: b.endsAt.toISOString() }} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
