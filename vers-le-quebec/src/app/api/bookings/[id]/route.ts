import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { action } = await req.json();
  const b = await prisma.sessionBooking.findUnique({ where: { id: params.id }, include: { teacher: true } });
  if (!b) return json({ error: "Séance introuvable." }, 404);
  const isTeacher = b.teacher.userId === user.id;
  const isLearner = b.learnerId === user.id;

  if (action === "accept" && isTeacher && b.status === "REQUESTED") {
    return json({ booking: await prisma.sessionBooking.update({ where: { id: b.id }, data: { status: "CONFIRMED" } }) });
  }
  if (action === "decline" && isTeacher && b.status === "REQUESTED") {
    return json({ booking: await prisma.sessionBooking.update({ where: { id: b.id }, data: { status: "DECLINED" } }) });
  }
  if (action === "cancel" && isLearner && (b.status === "REQUESTED" || b.status === "CONFIRMED")) {
    return json({ booking: await prisma.sessionBooking.update({ where: { id: b.id }, data: { status: "CANCELLED" } }) });
  }
  if (action === "pay" && isLearner && b.status === "CONFIRMED") {
    // Paiement démo — point de branchement Stripe (voir README).
    return json({ booking: await prisma.sessionBooking.update({ where: { id: b.id }, data: { paid: true } }) });
  }
  if (action === "complete" && (isTeacher || isLearner) && b.status === "CONFIRMED" && b.endsAt.getTime() < Date.now()) {
    return json({ booking: await prisma.sessionBooking.update({ where: { id: b.id }, data: { status: "COMPLETED" } }) });
  }
  return json({ error: "Action non permise." }, 403);
}
