import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Immersion() {
  const user = await requireUser();
  const items = await prisma.mediaItem.findMany({ orderBy: [{ dialect: "asc" }, { level: "asc" }] });
  const mine = items.filter((m) => user.dialect === "BOTH" || m.dialect === user.dialect || m.dialect === "BOTH");
  const rest = items.filter((m) => !mine.includes(m));
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-bleu">Immersion — musique et vidéo</h1>
        <p className="text-encre/60">Ton oreille apprend même quand tu relaxes. Sélection classée par accent et par niveau.</p>
      </div>
      <Section title={user.dialect === "FR" ? "Pour ton accent cible 🇫🇷" : "Pour ton accent cible ⚜"} items={mine} />
      {rest.length > 0 && <Section title="Pour comparer" items={rest} muted />}
    </div>
  );
}

function Section({ title, items, muted }: { title: string; items: any[]; muted?: boolean }) {
  if (!items.length) return null;
  return (
    <section className={muted ? "opacity-80" : ""}>
      <h2 className="mb-3 font-bold">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((m) => (
          <div key={m.id} className="card flex items-start gap-3">
            <span className="text-2xl">{m.icon}</span>
            <div className="min-w-0">
              <p className="font-bold">{m.title}</p>
              <p className="text-sm text-encre/60">{m.creator}</p>
              <p className="mt-1 text-xs text-encre/50">{m.kind === "music" ? "🎵 Musique" : "📺 Vidéo"} · <span className="chip-amber">{m.level}</span> · {m.dialect === "QC" ? "⚜ QC" : m.dialect === "FR" ? "🇫🇷 FR" : "🌍"}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
