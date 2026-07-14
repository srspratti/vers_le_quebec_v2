import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function PUT(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const t = await prisma.teacherProfile.findUnique({ where: { userId: user.id } });
  if (!t) return json({ error: "Profil prof requis." }, 403);
  const { slots } = await req.json();
  if (!Array.isArray(slots)) return json({ error: "slots requis" }, 400);
  const clean = slots
    .map((s: any) => ({ weekday: parseInt(s.weekday, 10), startMinute: parseInt(s.startMinute, 10), endMinute: parseInt(s.endMinute, 10) }))
    .filter((s) => s.weekday >= 0 && s.weekday <= 6 && s.startMinute >= 0 && s.endMinute <= 24 * 60 && s.endMinute - s.startMinute >= 30)
    .slice(0, 30);
  await prisma.$transaction([
    prisma.availabilitySlot.deleteMany({ where: { teacherId: t.id } }),
    prisma.availabilitySlot.createMany({ data: clean.map((s) => ({ ...s, teacherId: t.id })) }),
  ]);
  return json({ ok: true, count: clean.length });
}
