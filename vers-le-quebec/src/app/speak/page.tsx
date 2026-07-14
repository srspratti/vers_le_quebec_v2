import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SpeakClient from "@/components/SpeakClient";

export const dynamic = "force-dynamic";

export default async function Speak() {
  const user = await requireUser();
  const [profile, history] = await Promise.all([
    prisma.speakerProfile.findUnique({ where: { userId: user.id } }),
    prisma.practiceCall.findMany({ where: { speakerId: user.id, status: "ENDED" }, orderBy: { createdAt: "desc" }, take: 10, include: { learner: { select: { name: true } } } }),
  ]);
  return <SpeakClient profile={profile ? JSON.parse(JSON.stringify(profile)) : null} history={JSON.parse(JSON.stringify(history))} />;
}
