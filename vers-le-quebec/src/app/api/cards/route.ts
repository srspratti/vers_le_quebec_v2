import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { front, back, ipaQc, note } = await req.json();
  if (!front || !back) return json({ error: "Recto et verso requis." }, 400);
  const card = await prisma.card.create({ data: { userId: user.id, front, back, ipaQc: ipaQc || null, note: note || null, tag: "Perso" } });
  return json({ card });
}
