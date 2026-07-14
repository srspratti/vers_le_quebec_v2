import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

const schema = z.object({ eventId: z.string().min(1) });

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Requête invalide." }, 400);
  const { eventId } = parsed.data;
  const existing = await prisma.eventRsvp.findUnique({ where: { userId_eventId: { userId: user.id, eventId } } });
  if (existing) {
    await prisma.eventRsvp.delete({ where: { id: existing.id } });
    return json({ rsvped: false });
  }
  const count = await prisma.eventRsvp.count({ where: { eventId } });
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) return json({ error: "Rencontre introuvable." }, 404);
  if (count >= event.capacity) return json({ error: "Complet!" }, 409);
  await prisma.eventRsvp.create({ data: { userId: user.id, eventId } });
  return json({ rsvped: true });
}
