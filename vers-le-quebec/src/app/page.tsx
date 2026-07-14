import Link from "next/link";
import DialectDemo from "@/components/DialectDemo";

const FEATURES = [
  ["📚", "24 unités, A1 → B2", "Un parcours original aligné sur la francisation : de « Premiers contacts » à « L'entrevue d'embauche »."],
  ["🃏", "Révision espacée (FSRS)", "Des cartes qui reviennent juste avant que tu oublies. Ton vocabulaire, ta cadence."],
  ["👂", "Écoute d'ici", "Ombrage (shadowing), paires minimales québécoises, dictées graduées — l'oreille avant tout."],
  ["🎙️", "Prononciation notée", "Enregistre-toi, compare, reçois une analyse phonème par phonème (affrication comprise)."],
  ["🧑‍🏫", "Profs en direct", "Réserve une séance vidéo avec un vrai prof, envoie tes devoirs, pose tes questions."],
  ["📞", "Appelle un Québécois", "Des locuteurs d'ici, en ligne maintenant. 5 minutes ou une heure — tu décides."],
];

export default function Landing() {
  return (
    <div className="space-y-16 py-6">
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div className="space-y-5">
          <p className="text-sm font-bold uppercase tracking-widest text-erable">Francisation A1 → B2</p>
          <h1 className="text-4xl font-bold leading-tight text-bleu md:text-5xl">
            Le français d'ici, <br />avec du vrai monde.
          </h1>
          <p className="max-w-md text-lg text-encre/70">
            Cours complets, prononciation québécoise, profs en direct et appels de pratique
            avec des Montréalais. Tout au même endroit.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/register" className="btn-accent">Commencer gratuitement</Link>
            <Link href="/login" className="btn-ghost">J'ai déjà un compte</Link>
          </div>
        </div>
        <div className="justify-self-center"><DialectDemo /></div>
      </section>

      <section>
        <h2 className="mb-6 text-2xl font-bold text-bleu">Tout ce qu'il faut pour parler, pas juste étudier</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([icon, title, desc]) => (
            <div key={title} className="card">
              <p className="text-2xl">{icon}</p>
              <h3 className="mt-2 font-bold">{title}</h3>
              <p className="mt-1 text-sm text-encre/70">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card md:p-8">
        <h2 className="text-2xl font-bold text-bleu">Comment ça marche</h2>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          <div><p className="lys font-bold">Apprends</p><p className="mt-1 text-sm text-encre/70">Suis les unités, révise tes cartes, entraîne ta conjugaison et tes prépositions.</p></div>
          <div><p className="lys font-bold">Pratique</p><p className="mt-1 text-sm text-encre/70">Enregistre ta prononciation, fais tes dictées, jase avec le tuteur IA.</p></div>
          <div><p className="lys font-bold">Parle</p><p className="mt-1 text-sm text-encre/70">Réserve un prof, soumets tes devoirs, ou appelle un locuteur en ligne — là, maintenant.</p></div>
        </div>
      </section>

      <section>
        <h2 className="mb-6 text-2xl font-bold text-bleu">Des prix simples</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card">
            <h3 className="font-bold">Libre</h3>
            <p className="my-2 font-display text-3xl font-bold">0 $</p>
            <p className="text-sm text-encre/70">Unités A1, cartes de révision, outils d'écoute et de conjugaison, appels communautaires.</p>
          </div>
          <div className="card border-2 border-erable">
            <h3 className="font-bold">Plus</h3>
            <p className="my-2 font-display text-3xl font-bold">14 $<span className="text-base font-normal text-encre/50">/mois</span></p>
            <p className="text-sm text-encre/70">Tout le parcours A1 → B2, tuteur IA illimité, analyse de prononciation, corrections prioritaires.</p>
          </div>
          <div className="card">
            <h3 className="font-bold">Séances avec prof</h3>
            <p className="my-2 font-display text-3xl font-bold">dès 12 $</p>
            <p className="text-sm text-encre/70">À la carte, selon le tarif de chaque prof. Séance d'essai à prix réduit.</p>
          </div>
        </div>
      </section>

      <footer className="border-t border-givre pt-6 text-sm text-encre/50">
        <p>⚜ Vers le Québec — bâti à Montréal. Contenu pédagogique original.</p>
      </footer>
    </div>
  );
}
