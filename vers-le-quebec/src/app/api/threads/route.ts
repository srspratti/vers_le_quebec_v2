import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { teacherId, subject, body } = await req.json();
  if (!teacherId || !subject || !body) return json({ error: "Prof, sujet et message requis." }, 400);
  const teacher = await prisma.user.findFirst({ where: { id: teacherId, teacherProfile: { isNot: null } } });
  if (!teacher) return json({ error: "Prof introuvable." }, 404);
  const thread = await prisma.thread.create({
    data: { learnerId: user.id, teacherId, subject, messages: { create: { senderId: user.id, body } } },
  });
  return json({ thread });
}
