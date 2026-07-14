import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const c = await prisma.practiceCall.findUnique({ where: { id: params.id }, include: { speaker: { select: { name: true } }, learner: { select: { name: true } } } });
  if (!c || (c.learnerId !== user.id && c.speakerId !== user.id)) return json({ error: "Appel introuvable." }, 404);
  return json({ call: { id: c.id, status: c.status, roomName: c.roomName, maxMinutes: c.maxMinutes, learner: c.learner.name, speaker: c.speaker.name, learnerRating: c.learnerRating, speakerRating: c.speakerRating } });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { action, durationSec, rating } = await req.json();
  const c = await prisma.practiceCall.findUnique({ where: { id: params.id } });
  if (!c || (c.learnerId !== user.id && c.speakerId !== user.id)) return json({ error: "Appel introuvable." }, 404);
  const isSpeaker = c.speakerId === user.id;

  if (action === "accept" && isSpeaker && c.status === "RINGING") {
    return json({ call: await prisma.practiceCall.update({ where: { id: c.id }, data: { status: "ACTIVE", startedAt: new Date() } }) });
  }
  if (action === "decline" && isSpeaker && c.status === "RINGING") {
    return json({ call: await prisma.practiceCall.update({ where: { id: c.id }, data: { status: "DECLINED" } }) });
  }
  if (action === "missed" && c.status === "RINGING") {
    return json({ call: await prisma.practiceCall.update({ where: { id: c.id }, data: { status: "MISSED" } }) });
  }
  if (action === "end" && (c.status === "ACTIVE" || c.status === "RINGING")) {
    const dur = Math.max(0, parseInt(durationSec, 10) || 0);
    const updated = await prisma.practiceCall.update({ where: { id: c.id }, data: { status: "ENDED", endedAt: new Date(), durationSec: dur } });
    if (dur > 0) {
      await prisma.speakerProfile.updateMany({ where: { userId: c.speakerId }, data: { totalCalls: { increment: 1 }, totalMinutes: { increment: Math.round(dur / 60) } } });
    }
    return json({ call: updated });
  }
  if (action === "rate" && c.status === "ENDED") {
    const r = Math.max(1, Math.min(5, parseInt(rating, 10) || 0));
    if (!r) return json({ error: "Note invalide." }, 400);
    if (isSpeaker) {
      return json({ call: await prisma.practiceCall.update({ where: { id: c.id }, data: { speakerRating: r } }) });
    }
    const updated = await prisma.practiceCall.update({ where: { id: c.id }, data: { learnerRating: r } });
    const sp = await prisma.speakerProfile.findUnique({ where: { userId: c.speakerId } });
    if (sp) {
      const newCount = sp.ratingCount + 1;
      const newRating = (sp.rating * sp.ratingCount + r) / newCount;
      await prisma.speakerProfile.update({ where: { id: sp.id }, data: { rating: Math.round(newRating * 10) / 10, ratingCount: newCount } });
    }
    return json({ call: updated });
  }
  return json({ error: "Action non permise." }, 403);
}
