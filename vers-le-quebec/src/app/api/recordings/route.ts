import { prisma } from "@/lib/prisma";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function GET() {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const recordings = await prisma.recording.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 12,
  });
  return json({ recordings });
}
