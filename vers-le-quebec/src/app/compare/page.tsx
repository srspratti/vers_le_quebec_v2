import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CompareClient from "@/components/CompareClient";

export const dynamic = "force-dynamic";

export default async function Compare() {
  await requireUser();
  const entries = await prisma.dialectEntry.findMany({ orderBy: { category: "asc" } });
  return <CompareClient entries={JSON.parse(JSON.stringify(entries))} />;
}
