import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";
import { chatReply, type Dialect } from "@/lib/ai";
import { awardXp, XP } from "@/lib/gamify";

// Conversations persistées avec Léa — flux hérité de Bilingue.
const schema = z.object({
  message: z.string().min(1).max(1000),
  scenario: z.string().max(60).default("jasette"),
  sessionId: z.string().optional(),
});

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Message invalide." }, 400);
  const { message, scenario } = parsed.data;
  const dialect = user.dialect as Dialect;

  let sessionId = parsed.data.sessionId;
  if (sessionId) {
    const owns = await prisma.chatSession.findFirst({ where: { id: sessionId, userId: user.id } });
    if (!owns) sessionId = undefined;
  }
  if (!sessionId) {
    const session = await prisma.chatSession.create({ data: { userId: user.id, dialect, scenario } });
    sessionId = session.id;
  }

  await prisma.chatMessage.create({ data: { sessionId, role: "user", content: message } });

  const history = await prisma.chatMessage.findMany({ where: { sessionId }, orderBy: { createdAt: "asc" }, take: 20 });
  const reply = await chatReply({
    dialect,
    level: user.level,
    scenario,
    history: history.map((h) => ({ role: h.role as "user" | "assistant", content: h.content })),
  });

  await prisma.chatMessage.create({ data: { sessionId, role: "assistant", content: reply.content, translation: reply.translation } });
  await awardXp(user.id, XP.CHAT);
  return json({ sessionId, ...reply });
}

// Reprendre la dernière conversation (ou lister les récentes).
export async function GET() {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const session = await prisma.chatSession.findFirst({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  return json({ session });
}
