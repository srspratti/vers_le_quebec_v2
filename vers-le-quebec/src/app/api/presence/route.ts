import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { online } = await req.json();
  const sp = await prisma.speakerProfile.findUnique({ where: { userId: user.id } });
  if (!sp) return json({ error: "Profil locuteur requis." }, 403);
  await prisma.speakerProfile.update({ where: { id: sp.id }, data: { isOnline: !!online, lastSeenAt: new Date() } });
  return json({ ok: true });
}
