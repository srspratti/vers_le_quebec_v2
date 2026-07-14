import { NextResponse } from "next/server";
import { getSessionUser, SessionUser } from "./auth";

// Retourne l'utilisateur connecté, ou une réponse 401 à renvoyer telle quelle.
export async function requireApiUser(): Promise<SessionUser | NextResponse> {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  return user;
}
export function isRes(x: any): x is NextResponse {
  return x instanceof NextResponse;
}
export function json(data: any, status = 200) {
  return NextResponse.json(data, { status });
}
