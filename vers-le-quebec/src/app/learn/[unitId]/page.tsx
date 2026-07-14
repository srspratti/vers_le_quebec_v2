import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import UnitView from "@/components/UnitView";

export const dynamic = "force-dynamic";

export default async function UnitPage({ params }: { params: { unitId: string } }) {
  const user = await requireUser();
  const unit = await prisma.unit.findUnique({ where: { id: params.unitId }, include: { lessons: { orderBy: { order: "asc" } } } });
  if (!unit) notFound();
  return <UnitView unit={JSON.parse(JSON.stringify(unit))} dialect={user.dialect} />;
}
