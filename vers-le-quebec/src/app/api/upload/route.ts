import { saveUpload } from "@/lib/storage";
import { json, requireApiUser, isRes } from "@/lib/api";

export async function POST(req: Request) {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const fd = await req.formData();
  const file = fd.get("file") as File | null;
  if (!file) return json({ error: "Aucun fichier reçu." }, 400);
  if (file.size > 20 * 1024 * 1024) return json({ error: "Fichier trop lourd (20 Mo max)." }, 400);
  const url = await saveUpload(file);
  return json({ url });
}
