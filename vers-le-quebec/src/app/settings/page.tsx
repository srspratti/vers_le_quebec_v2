import { requireUser } from "@/lib/auth";
import SettingsClient from "@/components/SettingsClient";

export const dynamic = "force-dynamic";

export default async function Settings() {
  const user = await requireUser();
  return <SettingsClient user={user} />;
}
