import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { redirect } from "next/navigation";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Courriel",
      credentials: {
        email: { label: "Courriel", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await prisma.user.findUnique({ where: { email: credentials.email.toLowerCase() } });
        if (!user) return null;
        const ok = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!ok) return null;
        return { id: user.id, email: user.email, name: user.name } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.uid = (user as any).id;
      return token;
    },
    async session({ session, token }) {
      if (token?.uid) (session as any).uid = token.uid;
      return session;
    },
  },
};

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  roles: string[];
  dialect: "QC" | "FR" | "BOTH";
  level: string;
  xp: number;
  streak: number;
  dailyGoalMin: number;
  onboarded: boolean;
  hasTeacherProfile: boolean;
  hasSpeakerProfile: boolean;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  const uid = (session as any)?.uid as string | undefined;
  if (!uid) return null;
  const user = await prisma.user.findUnique({
    where: { id: uid },
    include: { teacherProfile: { select: { id: true } }, speakerProfile: { select: { id: true } } },
  });
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    roles: user.roles,
    dialect: user.dialect,
    level: user.level,
    xp: user.xp,
    streak: user.streak,
    dailyGoalMin: user.dailyGoalMin,
    onboarded: user.onboarded,
    hasTeacherProfile: !!user.teacherProfile,
    hasSpeakerProfile: !!user.speakerProfile,
  };
}

export async function requireUser(): Promise<SessionUser> {
  const u = await getSessionUser();
  if (!u) redirect("/login");
  return u;
}
