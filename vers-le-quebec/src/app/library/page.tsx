import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
const KIND_FR: Record<string, string> = { book: "Livre", website: "Site web", reference: "Référence", reader: "Lecture facile" };

export default async function Library() {
  await requireUser();
  const resources = await prisma.resource.findMany({ orderBy: { kind: "asc" } });
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-bleu">Bibliothèque</h1>
        <p className="text-encre/60">Dictionnaires, références et lectures — le nécessaire pour être autonome.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {resources.map((r) => {
          const inner = (
            <div className="flex items-start gap-3">
              <span className="text-2xl">{r.icon}</span>
              <div>
                <p className="font-bold">{r.title}</p>
                <p className="text-sm text-encre/60">{r.author}</p>
                <p className="mt-1 text-xs text-encre/50">{KIND_FR[r.kind] || r.kind} · {r.dialect === "QC" ? "⚜ QC" : r.dialect === "FR" ? "🇫🇷 FR" : "🌍 Les deux"}</p>
              </div>
            </div>
          );
          return r.url ? (
            <a key={r.id} href={r.url} target="_blank" rel="noreferrer" className="card transition hover:border-bleu">{inner}</a>
          ) : (
            <div key={r.id} className="card">{inner}</div>
          );
        })}
      </div>
    </div>
  );
}
