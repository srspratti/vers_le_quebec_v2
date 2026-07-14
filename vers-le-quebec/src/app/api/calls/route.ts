import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { speakerUserId, maxMinutes } = await req.json();
  const sp = await prisma.speakerProfile.findUnique({ where: { userId: speakerUserId } });
  if (!sp || !sp.isOnline) return json({ error: "Ce locuteur n'est plus en ligne." }, 409);
  if (sp.userId === user.id) return json({ error: "On ne s'appelle pas soi-même 😉" }, 400);
  const call = await prisma.practiceCall.create({
    data: { learnerId: user.id, speakerId: sp.userId, maxMinutes: maxMinutes ? Math.max(5, Math.min(120, parseInt(maxMinutes, 10))) : null },
  });
  return json({ call: { id: call.id, roomName: call.roomName, status: call.status } });
}
