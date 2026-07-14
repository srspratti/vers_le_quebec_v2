import { json, requireApiUser, isRes } from "@/lib/api";

// Configuration ICE pour WebRTC.
// Par défaut : serveurs STUN publics (suffisant pour la plupart des réseaux résidentiels).
// Si TURN_URL est défini (réseaux d'entreprise stricts), on l'ajoute — voir DEPLOY_GUIDE.
export async function GET() {
  const user = await requireApiUser();
  if (isRes(user)) return user;
  const iceServers: any[] = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ];
  if (process.env.TURN_URL) {
    iceServers.push({
      urls: process.env.TURN_URL,
      username: process.env.TURN_USERNAME || undefined,
      credential: process.env.TURN_PASSWORD || undefined,
    });
  }
  return json({ iceServers });
}
