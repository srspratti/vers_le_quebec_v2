import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
const LEVELS = ["A1", "A2", "B1", "B2"];
const LEVEL_LABEL: Record<string, string> = { A1: "Débutant — la survie et la vie", A2: "Élémentaire — l'autonomie", B1: "Intermédiaire — la nuance", B2: "Avancé — le travail et la société" };

export default async function Learn() {
  const user = await requireUser();
  const [units, progress] = await Promise.all([
    prisma.unit.findMany({ orderBy: { order: "asc" } }),
    prisma.progress.findMany({ where: { userId: user.id, key: { startsWith: "unit:" } } }),
  ]);
  const done = new Set(progress.map((p) => p.key));

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-bleu">Parcours de francisation</h1>
      {LEVELS.map((lv) => (
        <section key={lv}>
          <h2 className="mb-3 font-bold"><span className="chip-amber mr-2">{lv}</span>{LEVEL_LABEL[lv]}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {units.filter((u) => u.level === lv).map((u) => (
              <Link key={u.id} href={`/learn/${u.id}`} className="card transition hover:border-bleu">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold">{u.order}. {u.title}</p>
                  {done.has(`unit:${u.order}`) && <span className="chip-green">✓ Fait</span>}
                </div>
                <p className="mt-1 text-sm text-encre/60">{u.description}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
