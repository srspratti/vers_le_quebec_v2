import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import HomeworkClient from "@/components/HomeworkClient";

export const dynamic = "force-dynamic";

export default async function Homework({ searchParams }: { searchParams: { teacher?: string } }) {
  const user = await requireUser();
  const [teachers, subs] = await Promise.all([
    prisma.user.findMany({ where: { teacherProfile: { isNot: null } }, select: { id: true, name: true } }),
    prisma.homeworkSubmission.findMany({ where: { learnerId: user.id }, orderBy: { createdAt: "desc" }, include: { teacher: { select: { name: true } } } }),
  ]);
  return <HomeworkClient teachers={teachers} initial={JSON.parse(JSON.stringify(subs))} preselect={searchParams.teacher || ""} />;
}
