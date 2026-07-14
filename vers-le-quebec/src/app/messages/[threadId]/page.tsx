import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ThreadClient from "@/components/ThreadClient";

export const dynamic = "force-dynamic";

export default async function ThreadPage({ params }: { params: { threadId: string } }) {
  const user = await requireUser();
  const t = await prisma.thread.findUnique({ where: { id: params.threadId }, include: { learner: true, teacher: true } });
  if (!t || (t.learnerId !== user.id && t.teacherId !== user.id)) notFound();
  const other = t.learnerId === user.id ? t.teacher.name : t.learner.name;
  return <ThreadClient threadId={t.id} subject={t.subject} other={other} me={user.id} />;
}
