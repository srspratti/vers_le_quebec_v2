import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function GET() {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const cutoff = new Date(Date.now() - 60_000);
  const speakers = await prisma.speakerProfile.findMany({
    where: { isOnline: true, lastSeenAt: { gte: cutoff }, NOT: { userId: user.id } },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { rating: "desc" },
  });
  return json({
    speakers: speakers.map((s) => ({
      id: s.id, userId: s.user.id, name: s.user.name, region: s.region, intro: s.intro,
      interests: s.interests, rating: s.rating, ratingCount: s.ratingCount, totalCalls: s.totalCalls,
    })),
  });
}
