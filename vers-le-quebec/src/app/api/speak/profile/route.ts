import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { region, intro, interests } = await req.json();
  if (!region || !intro) return json({ error: "Région et présentation requises." }, 400);
  const list = String(interests || "").split(",").map((s: string) => s.trim()).filter(Boolean).slice(0, 8);
  const existing = await prisma.speakerProfile.findUnique({ where: { userId: user.id } });
  const profile = existing
    ? await prisma.speakerProfile.update({ where: { id: existing.id }, data: { region, intro, interests: list } })
    : await prisma.speakerProfile.create({ data: { userId: user.id, region, intro, interests: list } });
  const u = await prisma.user.findUnique({ where: { id: user.id } });
  if (u && !u.roles.includes("SPEAKER")) {
    await prisma.user.update({ where: { id: user.id }, data: { roles: { push: "SPEAKER" } } });
  }
  return json({ profile });
}
