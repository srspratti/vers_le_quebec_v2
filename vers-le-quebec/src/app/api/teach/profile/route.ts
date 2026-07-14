import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const { headline, bio, specialties, hourlyRateCad, trialRateCad, yearsExperience } = await req.json();
  if (!headline || !bio) return json({ error: "Titre et bio requis." }, 400);
  const rate = Math.max(10, Math.min(200, parseInt(hourlyRateCad, 10) || 30));
  const trial = Math.max(5, Math.min(rate, parseInt(trialRateCad, 10) || Math.round(rate / 2)));
  const specs = String(specialties || "").split(",").map((s: string) => s.trim()).filter(Boolean).slice(0, 6);
  const existing = await prisma.teacherProfile.findUnique({ where: { userId: user.id } });
  const profile = existing
    ? await prisma.teacherProfile.update({ where: { id: existing.id }, data: { headline, bio, specialties: specs, hourlyRateCad: rate, trialRateCad: trial, yearsExperience: parseInt(yearsExperience, 10) || 0 } })
    : await prisma.teacherProfile.create({ data: { userId: user.id, headline, bio, specialties: specs, hourlyRateCad: rate, trialRateCad: trial, yearsExperience: parseInt(yearsExperience, 10) || 0 } });
  const u = await prisma.user.findUnique({ where: { id: user.id } });
  if (u && !u.roles.includes("TEACHER")) {
    await prisma.user.update({ where: { id: user.id }, data: { roles: { push: "TEACHER" } } });
  }
  return json({ profile });
}
