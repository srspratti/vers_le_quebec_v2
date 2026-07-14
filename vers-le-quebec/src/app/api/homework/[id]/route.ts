import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const hw = await prisma.homeworkSubmission.findUnique({ where: { id: params.id } });
  if (!hw) return json({ error: "Devoir introuvable." }, 404);
  if (hw.teacherId !== user.id) return json({ error: "Seul le prof destinataire peut corriger." }, 403);
  const { feedbackText, feedbackAudioUrl, grade } = await req.json();
  if (!feedbackText && !feedbackAudioUrl) return json({ error: "Ajoute une rétroaction écrite ou audio." }, 400);
  const updated = await prisma.homeworkSubmission.update({
    where: { id: hw.id },
    data: { feedbackText: feedbackText || null, feedbackAudioUrl: feedbackAudioUrl || null, grade: grade || null, status: "RETURNED", returnedAt: new Date() },
  });
  return json({ homework: updated });
}
