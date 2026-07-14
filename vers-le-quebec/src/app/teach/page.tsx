import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import TeachClient from "@/components/TeachClient";

export const dynamic = "force-dynamic";

export default async function Teach() {
  const user = await requireUser();
  const profile = await prisma.teacherProfile.findUnique({ where: { userId: user.id }, include: { availability: { orderBy: [{ weekday: "asc" }, { startMinute: "asc" }] } } });
  if (!profile) return <TeachClient profile={null} bookings={[]} homework={[]} threads={[]} />;
  const [bookings, homework, threads] = await Promise.all([
    prisma.sessionBooking.findMany({ where: { teacherId: profile.id }, orderBy: { startsAt: "asc" }, include: { learner: { select: { name: true } } } }),
    prisma.homeworkSubmission.findMany({ where: { teacherId: user.id }, orderBy: { createdAt: "desc" }, include: { learner: { select: { name: true } } } }),
    prisma.thread.findMany({ where: { teacherId: user.id }, orderBy: { updatedAt: "desc" }, include: { learner: { select: { name: true } }, messages: { orderBy: { createdAt: "desc" }, take: 1 } } }),
  ]);
  return (
    <TeachClient
      profile={JSON.parse(JSON.stringify(profile))}
      bookings={JSON.parse(JSON.stringify(bookings))}
      homework={JSON.parse(JSON.stringify(homework))}
      threads={JSON.parse(JSON.stringify(threads))}
    />
  );
}
