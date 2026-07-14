import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function GET() {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const cutoff = new Date(Date.now() - 60_000);
  // Les sonneries trop vieilles sont marquées manquées.
  await prisma.practiceCall.updateMany({ where: { speakerId: user.id, status: "RINGING", createdAt: { lt: cutoff } }, data: { status: "MISSED" } });
  const calls = await prisma.practiceCall.findMany({
    where: { speakerId: user.id, status: "RINGING" },
    include: { learner: { select: { name: true } } },
    orderBy: { createdAt: "asc" },
  });
  return json({ calls: calls.map((c) => ({ id: c.id, roomName: c.roomName, learner: c.learner.name, maxMinutes: c.maxMinutes, createdAt: c.createdAt })) });
}
