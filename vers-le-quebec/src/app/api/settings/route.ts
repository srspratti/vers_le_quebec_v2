import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function PATCH(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { name, dialect, level, dailyGoalMin } = await req.json();
  const data: any = {};
  if (name && String(name).trim().length >= 2) data.name = String(name).trim();
  if (["QC", "FR", "BOTH"].includes(dialect)) data.dialect = dialect;
  if (["A1", "A2", "B1", "B2", "C1", "C2"].includes(level)) data.level = level;
  const goal = parseInt(dailyGoalMin, 10);
  if (goal >= 5 && goal <= 120) data.dailyGoalMin = goal;
  await prisma.user.update({ where: { id: user.id }, data });
  return json({ ok: true });
}
