// Protection des routes de l'app — héritée de Bilingue.
export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/dashboard/:path*", "/onboarding", "/learn/:path*", "/flashcards", "/listening",
    "/pronunciation", "/conjugation", "/grammar/:path*", "/quiz", "/tutor",
    "/teachers/:path*", "/sessions", "/homework", "/messages/:path*", "/practice",
    "/speak", "/teach", "/settings", "/call/:path*", "/compare", "/immersion",
    "/library", "/events",
  ],
};
