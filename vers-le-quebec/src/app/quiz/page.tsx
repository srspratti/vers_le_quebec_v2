import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import QuizClient from "@/components/QuizClient";

export const dynamic = "force-dynamic";

export default async function Quiz() {
  await requireUser();
  const all = await prisma.card.findMany({ where: { userId: null }, select: { front: true, back: true } });
  const shuffled = all.sort(() => Math.random() - 0.5).slice(0, 10);
  const pool = all.map((c) => c.back);
  return <QuizClient questions={JSON.parse(JSON.stringify(shuffled))} pool={pool} />;
}
