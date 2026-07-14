import Link from "next/link";
import { getSessionUser } from "@/lib/auth";

export default async function Nav() {
  const user = await getSessionUser();
  return (
    <nav className="sticky top-0 z-40 border-b border-givre bg-neige/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-3">
        <Link href={user ? "/dashboard" : "/"} className="mr-auto font-display text-lg font-bold text-bleu">
          <span className="text-erable">⚜</span> Vers le Québec
        </Link>
        {user ? (
          <>
            <NavLink href="/learn" label="Apprendre" />
            <NavLink href="/teachers" label="Profs" />
            <NavLink href="/practice" label="Parler" />
            <NavLink href="/homework" label="Devoirs" />
            <NavLink href="/messages" label="Messages" />
            <NavLink href="/settings" label={user.name.split(" ")[0]} />
          </>
        ) : (
          <>
            <NavLink href="/login" label="Connexion" />
            <Link href="/register" className="btn-accent btn-sm">Commencer</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  return <Link href={href} className="text-sm font-semibold text-encre/70 hover:text-bleu">{label}</Link>;
}
