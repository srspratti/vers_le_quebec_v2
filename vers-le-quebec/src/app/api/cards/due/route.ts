import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function GET() {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const mine = await prisma.card.count({ where: { userId: user.id } });
  if (mine === 0) {
    const templates = await prisma.card.findMany({ where: { userId: null } });
    if (templates.length) {
      await prisma.card.createMany({
        data: templates.map((t) => ({ userId: user.id, front: t.front, back: t.back, ipaQc: t.ipaQc, ipaEu: t.ipaEu, note: t.note, tag: t.tag })),
      });
    }
  }
  const now = new Date();
  const [due, total, dueCount] = await Promise.all([
    prisma.card.findMany({ where: { userId: user.id, due: { lte: now } }, orderBy: { due: "asc" }, take: 30 }),
    prisma.card.count({ where: { userId: user.id } }),
    prisma.card.count({ where: { userId: user.id, due: { lte: now } } }),
  ]);
  return json({ due, total, dueCount });
}
