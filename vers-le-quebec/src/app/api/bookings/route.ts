import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { teacherProfileId, startsAt, durationMin, topic, note } = await req.json();
  const t = await prisma.teacherProfile.findUnique({ where: { id: teacherProfileId } });
  if (!t) return json({ error: "Prof introuvable." }, 404);
  if (t.userId === user.id) return json({ error: "On ne réserve pas avec soi-même 😉" }, 400);
  const dur = Math.max(30, Math.min(120, parseInt(durationMin, 10) || 60));
  const start = new Date(startsAt);
  if (isNaN(start.getTime()) || start.getTime() < Date.now()) return json({ error: "Créneau invalide." }, 400);
  const end = new Date(start.getTime() + dur * 60_000);
  const clash = await prisma.sessionBooking.findFirst({
    where: { teacherId: t.id, status: { in: ["REQUESTED", "CONFIRMED"] }, startsAt: { lt: end }, endsAt: { gt: start } },
  });
  if (clash) return json({ error: "Ce créneau vient d'être pris. Choisis-en un autre." }, 409);
  const price = dur === 30 ? t.trialRateCad : Math.round(t.hourlyRateCad * dur / 60);
  const booking = await prisma.sessionBooking.create({
    data: { learnerId: user.id, teacherId: t.id, startsAt: start, endsAt: end, durationMin: dur, topic: topic || null, note: note || null, priceCad: price },
  });
  return json({ booking });
}
