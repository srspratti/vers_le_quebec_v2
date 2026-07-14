import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fmtMtl } from "@/lib/mtl";
import NewThread from "@/components/NewThread";

export const dynamic = "force-dynamic";

export default async function Messages({ searchParams }: { searchParams: { teacher?: string } }) {
  const user = await requireUser();
  const [threads, teachers] = await Promise.all([
    prisma.thread.findMany({
      where: { OR: [{ learnerId: user.id }, { teacherId: user.id }] },
      orderBy: { updatedAt: "desc" },
      include: { learner: { select: { name: true } }, teacher: { select: { name: true } }, messages: { orderBy: { createdAt: "desc" }, take: 1 } },
    }),
    prisma.user.findMany({ where: { teacherProfile: { isNot: null }, NOT: { id: user.id } }, select: { id: true, name: true } }),
  ]);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-bleu">Questions & messages</h1>
      <NewThread teachers={teachers} preselect={searchParams.teacher || ""} />
      <div className="space-y-2">
        {threads.length === 0 && <p className="text-sm text-encre/50">Aucune conversation. Pose ta première question à un prof!</p>}
        {threads.map((t) => (
          <Link key={t.id} href={`/messages/${t.id}`} className="card block transition hover:border-bleu">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold">{t.subject}</p>
              <p className="text-xs text-encre/40">{fmtMtl(t.updatedAt, { dateStyle: "short" })}</p>
            </div>
            <p className="text-sm text-encre/60">{t.learnerId === user.id ? `avec ${t.teacher.name}` : `de ${t.learner.name}`}</p>
            {t.messages[0] && <p className="mt-1 truncate text-sm text-encre/50">{t.messages[0].body || "🎙️ message audio"}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}
