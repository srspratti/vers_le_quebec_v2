import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { json } from "@/lib/api";

export async function POST(req: Request) {
  const { name, email, password } = await req.json();
  if (!name || !email || !password || password.length < 8) {
    return json({ error: "Nom, courriel et mot de passe (8 caractères minimum) requis." }, 400);
  }
  const exists = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (exists) return json({ error: "Un compte existe déjà avec ce courriel." }, 409);
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({ data: { name, email: email.toLowerCase(), passwordHash, roles: ["LEARNER"] } });
  return json({ ok: true });
}
