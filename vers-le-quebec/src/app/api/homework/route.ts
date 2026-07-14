import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { teacherId, title, unitRef, text, audioUrl, fileUrl } = await req.json();
  if (!teacherId || !title) return json({ error: "Prof et titre requis." }, 400);
  if (!text && !audioUrl && !fileUrl) return json({ error: "Ajoute au moins un texte, un audio ou un fichier." }, 400);
  const teacher = await prisma.user.findFirst({ where: { id: teacherId, teacherProfile: { isNot: null } } });
  if (!teacher) return json({ error: "Prof introuvable." }, 404);
  const hw = await prisma.homeworkSubmission.create({
    data: { learnerId: user.id, teacherId, title, unitRef: unitRef || null, text: text || null, audioUrl: audioUrl || null, fileUrl: fileUrl || null },
  });
  return json({ homework: hw });
}
