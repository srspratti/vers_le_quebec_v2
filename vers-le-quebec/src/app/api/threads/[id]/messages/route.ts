import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

async function guard(threadId: string, userId: string) {
  const t = await prisma.thread.findUnique({ where: { id: threadId } });
  if (!t || (t.learnerId !== userId && t.teacherId !== userId)) return null;
  return t;
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const t = await guard(params.id, user.id);
  if (!t) return json({ error: "Conversation introuvable." }, 404);
  const messages = await prisma.message.findMany({ where: { threadId: t.id }, orderBy: { createdAt: "asc" }, include: { sender: { select: { name: true } } } });
  return json({ messages });
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const t = await guard(params.id, user.id);
  if (!t) return json({ error: "Conversation introuvable." }, 404);
  const { body, audioUrl } = await req.json();
  if (!body && !audioUrl) return json({ error: "Message vide." }, 400);
  const message = await prisma.message.create({ data: { threadId: t.id, senderId: user.id, body: body || "", audioUrl: audioUrl || null } });
  await prisma.thread.update({ where: { id: t.id }, data: { updatedAt: new Date() } });
  return json({ message });
}
