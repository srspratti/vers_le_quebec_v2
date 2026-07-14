import { prisma } from "./prisma";
import { mtlParts } from "./mtl";

// XP + série (streak) — hérités de Bilingue.
// La journée est comptée en heure de Montréal.
export const XP = { UNIT: 25, QUIZ: 10, CARD: 2, PRONUNCIATION: 5, CHAT: 1 } as const;

function dayKey(d: Date) {
  const p = mtlParts(d);
  return p.y * 10000 + p.m * 100 + p.d;
}

export async function awardXp(userId: string, amount: number) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { streak: true, lastActiveAt: true } });
  if (!user) return;
  const now = new Date();
  const today = dayKey(now);
  const last = user.lastActiveAt ? dayKey(user.lastActiveAt) : 0;
  let streak = user.streak;
  if (last !== today) {
    const yesterday = dayKey(new Date(now.getTime() - 86400_000));
    streak = last === yesterday ? streak + 1 : 1;
  }
  await prisma.user.update({ where: { id: userId }, data: { xp: { increment: amount }, streak, lastActiveAt: now } });
}
