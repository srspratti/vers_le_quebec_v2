import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";
import { awardXp, XP } from "@/lib/gamify";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { key, score, total } = await req.json();
  if (!key) return json({ error: "key requis" }, 400);
  await prisma.progress.upsert({
    where: { userId_key: { userId: user.id, key } },
    create: { userId: user.id, key, score: score ?? 0, total: total ?? 0 },
    update: { score: score ?? 0, total: total ?? 0 },
  });
  const isNew = key.startsWith("unit:");
  await awardXp(user.id, isNew ? XP.UNIT : XP.QUIZ);
  return json({ ok: true });
}
