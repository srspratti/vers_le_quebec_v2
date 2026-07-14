import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";
import { review, Grade } from "@/lib/fsrs";
import { awardXp, XP } from "@/lib/gamify";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { grade } = await req.json();
  const card = await prisma.card.findFirst({ where: { id: params.id, userId: user.id } });
  if (!card) return json({ error: "Carte introuvable." }, 404);
  const next = review(
    { state: card.state as any, due: card.due, stability: card.stability, difficulty: card.difficulty, reps: card.reps, lapses: card.lapses, lastReview: card.lastReview },
    grade as Grade
  );
  await prisma.card.update({ where: { id: card.id }, data: { ...next, state: next.state as any } });
  await awardXp(user.id, XP.CARD);
  return json({ ok: true, due: next.due });
}
