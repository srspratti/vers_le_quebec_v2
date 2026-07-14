import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

// Signalisation WebRTC minimaliste par sondage (polling) en base de données.
// Suffisant pour du 1-à-1; passer à LiveKit/TURN pour la production à grande échelle (README).
export async function GET(req: Request, { params }: { params: { room: string } }) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const url = new URL(req.url);
  const after = url.searchParams.get("after");
  const signals = await prisma.rtcSignal.findMany({
    where: { roomName: params.room, senderId: { not: user.id }, ...(after ? { createdAt: { gt: new Date(after) } } : {}) },
    orderBy: { createdAt: "asc" },
    take: 50,
  });
  return json({ signals: signals.map((s) => ({ id: s.id, kind: s.kind, payload: s.payload, createdAt: s.createdAt.toISOString() })) });
}

export async function POST(req: Request, { params }: { params: { room: string } }) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { kind, payload } = await req.json();
  if (!kind || typeof payload !== "string") return json({ error: "Signal invalide." }, 400);
  await prisma.rtcSignal.create({ data: { roomName: params.room, senderId: user.id, kind, payload } });
  // Ménage : signaux de plus d'une heure.
  await prisma.rtcSignal.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 3600_000) } } });
  return json({ ok: true });
}
