import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";
import { mtlDate, mtlParts } from "@/lib/mtl";

// Génère les créneaux concrets des 14 prochains jours à partir de l'horaire hebdo,
// en heure de Montréal, en excluant le passé (+2 h de délai) et les séances déjà prises.
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const url = new URL(req.url);
  const dur = Math.max(30, Math.min(120, parseInt(url.searchParams.get("dur") || "60", 10)));

  const t = await prisma.teacherProfile.findUnique({
    where: { id: params.id },
    include: { availability: true, bookings: { where: { status: { in: ["REQUESTED", "CONFIRMED"] }, endsAt: { gte: new Date() } } } },
  });
  if (!t) return json({ error: "Prof introuvable." }, 404);

  const now = Date.now();
  const minStart = now + 2 * 3600_000;
  const busy = t.bookings.map((b) => [b.startsAt.getTime(), b.endsAt.getTime()] as const);
  const days: { label: string; slots: string[] }[] = [];
  const fmtDay = new Intl.DateTimeFormat("fr-CA", { timeZone: "America/Toronto", weekday: "long", day: "numeric", month: "long" });

  for (let i = 0; i < 14; i++) {
    const probe = new Date(now + i * 86400_000);
    const p = mtlParts(probe);
    const windows = t.availability.filter((a) => a.weekday === p.weekday);
    if (!windows.length) continue;
    const slots: string[] = [];
    for (const w of windows) {
      for (let m = w.startMinute; m + dur <= w.endMinute; m += 30) {
        const start = mtlDate(p.y, p.m, p.d, m);
        const end = start.getTime() + dur * 60_000;
        if (start.getTime() < minStart) continue;
        if (busy.some(([bs, be]) => start.getTime() < be && end > bs)) continue;
        slots.push(start.toISOString());
      }
    }
    if (slots.length) days.push({ label: fmtDay.format(mtlDate(p.y, p.m, p.d, 12 * 60)), slots });
  }
  return json({ days });
}
