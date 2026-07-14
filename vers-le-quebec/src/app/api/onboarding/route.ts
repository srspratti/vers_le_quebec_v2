import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

const schema = z.object({
  dialect: z.enum(["QC", "FR", "BOTH"]),
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  learningStyle: z.enum(["AUDITORY", "VISUAL", "KINESTHETIC", "SOCIAL"]),
  dailyGoalMin: z.number().int().min(5).max(120),
  motivation: z.string().min(1).max(120),
});

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ error: "Réponses invalides." }, 400);
  await prisma.user.update({ where: { id: user.id }, data: { ...parsed.data, onboarded: true } });
  return json({ ok: true });
}
