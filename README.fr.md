# ⚜ Vers le Québec — plateforme unifiée

*🇬🇧 [English version → README.md](./README.md) · 📦 [Guide de déploiement pas à pas (débutant) → DEPLOY_GUIDE.fr.md](./DEPLOY_GUIDE.fr.md)*

Le français d'ici, avec du vrai monde. Une seule app Next.js 14 qui fusionne toutes les lignes de produit :
parcours de francisation A1→B2, révision espacée FSRS, outils d'écoute et de prononciation québécoise,
entraîneur de conjugaison (passé composé / VANDERTRAMP), prépositions, tuteur IA, **place de marché de profs**
(séances vidéo, devoirs, questions) et **appels de pratique instantanés** avec des locuteurs natifs.

## Démarrage rapide

```bash
cp .env.example .env          # ajuste NEXTAUTH_SECRET (openssl rand -base64 32)
docker compose up -d db       # PostgreSQL 16 local
npm install
npm run db:push               # crée le schéma
npm run db:seed               # 24 unités + comptes démo
npm run dev                   # http://localhost:3000
```

**Comptes démo** (mot de passe `demo1234`) :
- `apprenant@demo.ca` — apprenant (profil complété : A2, auditif, 3 jours de série)
- `prof@demo.ca` (Marie-Ève, 40 $/h), `prof2@demo.ca` (Karim, 32 $/h), `prof3@demo.ca` (Sophie, 31 $/h), `prof4@demo.ca` (Julien, français européen, 24 $/h)
- `locuteur@demo.ca` — locuteur pour les appels de pratique

**Tester un appel de bout en bout** : ouvre deux navigateurs (ou un onglet privé).
1. `locuteur@demo.ca` → *Espace locuteur* → **Me mettre en ligne** (laisser la page ouverte).
2. `apprenant@demo.ca` → *Parler* → choisir la durée → **Appeler**.
3. Le locuteur voit sonner, **Répondre** → salle WebRTC audio (vidéo activable).

## Architecture

- **Next.js 14 (App Router) + TypeScript + Tailwind**, tout servi par un seul service (pas de CORS).
- **PostgreSQL + Prisma** : utilisateurs multi-rôles (LEARNER/TEACHER/SPEAKER), profils profs
  (tarif, essai, horaire hebdo), réservations avec cycle de vie, devoirs avec rétroaction texte/audio,
  fils de questions, appels de pratique, signaux WebRTC, unités/leçons/cartes/progrès.
- **NextAuth (credentials + JWT)**, mots de passe bcrypt.
- **FSRS** maison (`src/lib/fsrs.ts`) : 4 notes (À revoir/Difficile/Correct/Facile), clonage paresseux
  des cartes modèles au premier passage.
- **Fuseau horaire produit : America/Toronto.** Les horaires profs sont stockés en minutes locales et
  convertis en instants UTC par `src/lib/mtl.ts` (génération de créneaux sur 14 jours, conflits exclus).
- **Appels WebRTC pair-à-pair** avec signalisation par sondage en base (`/api/rtc/[room]`), STUN Google.
  Présence des locuteurs par battement de cœur (25 s) + sondage.
- **Stockage des fichiers** (`src/lib/storage.ts`) : local `public/uploads` en dev, **S3-compatible**
  (Tigris/R2/MinIO/S3) dès que `S3_BUCKET` est défini — règle le point en suspens « Vercel Blob/S3 ».
- **Tuteur IA** (`src/lib/ai.ts`) : API Anthropic (`ANTHROPIC_MODEL`, défaut `claude-sonnet-4-6`) avec
  **repli simulé déterministe** sans clé — patron « mock d'abord », rien ne casse hors ligne.
- **Analyse de prononciation** : si `MFA_SERVICE_URL` est défini, la requête (texte+audio+dialecte) est
  transférée à ton service FastAPI/Montreal Forced Aligner existant; sinon, analyse simulée avec
  conseils phonétiques québécois (affrication t͡s/d͡z, [ɪ] relâché, ɑː, nasales).

## Points de branchement production

| Sujet | Démo actuelle | Production |
|---|---|---|
| Paiement | bouton « Payer (démo) » (`/api/bookings/[id]`, action `pay`) | Stripe Checkout + webhook → `paid=true` |
| Fichiers | disque local | `S3_*` dans `.env` (Tigris sur Fly, R2/S3 sur Vercel) |
| Appels | P2P + STUN, sondage 1,5 s | serveur TURN (`coturn`) ou LiveKit; remplacer le polling par WebSocket |
| Prononciation | mock déterministe | `MFA_SERVICE_URL` → ton service MFA FastAPI |
| Tuteur | mock sans clé | `ANTHROPIC_API_KEY` |

## Déploiement

👉 **Le guide complet, écrit pour une personne non technique (chaque concept expliqué), est dans [DEPLOY_GUIDE.fr.md](./DEPLOY_GUIDE.fr.md)** — deux chemins détaillés : **Vercel** (Neon + Cloudflare R2) et **Fly.io** (région Montréal `yul`, Dockerfile et `fly.toml` inclus dans le repo, Tigris ou volume persistant).

## Fusion du repo Bilingue (intégré tel quel, adapté au design d'ici)

- **Modèle de dialecte QC / FR / BOTH** (remplace QC/EU) — le mode « les deux » affiche les deux API côte à côte dans les unités.
- **Questionnaire d'accueil** (`/onboarding`) : accent cible, niveau CECR, style d'apprentissage, objectif quotidien, motivation → profil apprenant.
- **Gamification** : XP et série (streak) comptés en heure de Montréal (`src/lib/gamify.ts`), affichés au tableau de bord. Barème : unité 25, quiz 10, carte 2, prononciation 5, message à Léa 1.
- **Léa, tuteur IA** : SDK Anthropic officiel, scénarios (café, épicerie, clinique, proprio, entrevue…), **conversations persistées** (`ChatSession`/`ChatMessage`) avec traduction anglaise par message.
- **Prononciation persistée** : chaque essai devient un `Recording` (score + rétroaction structurée), avec historique dans la page. **Nouvelle échelle à trois niveaux** : MFA → Claude+transcript (Web Speech, flux Bilingue) → simulé.
- **Québec ⇄ France** (`/compare`) : entrées `DialectEntry` côte à côte avec API et TTS des deux variétés.
- **Immersion** (`/immersion`), **Bibliothèque** (`/library`), **Rencontres** (`/events`, RSVP avec capacité) — contenu seed porté et enrichi.
- **Middleware** de protection des routes (next-auth), **zod** pour la validation, `binaryTargets` Prisma incluant rhel (Vercel).
- Les « tuteurs » statiques de Bilingue deviennent de **vrais profs** de la place de marché : Sophie Bélanger (QC) et Julien Moreau (FR) s'ajoutent à Marie-Ève et Karim.

## Traçabilité des styles d'apprentissage (fusion des produits)

- Vers le Québec (app d'origine) → unités 1-24, FSRS, ombrage, paires minimales, dictées, score de prononciation, quiz.
- Suite prépositions → `/grammar/prepositions` (3 séries d'exercices + aide-mémoire imprimable, CSS print).
- Entraîneur passé composé → `/conjugation` (VANDERTRAMP, switchers, accord du PP, savoir/connaître, tables, exercices).
- Bilingue MVP → pile Next/Prisma/NextAuth, dialecte QC/FR/BOTH, onboarding, XP/streak, Léa (chat persisté + traductions), Recording, comparaison de dialectes, immersion, bibliothèque, rencontres, middleware, zod.
- **Nouveau** : place de marché profs (réservation, devoirs, questions) + appels instantanés communautaires.

## Monétisation (esquisse)

Gratuit (A1 + outils + appels communautaires) → **Plus 14 $/mois** (parcours complet, IA illimitée,
analyse de prononciation) → séances profs à la carte avec **commission plateforme 15 %** (à implémenter
dans le flux Stripe). Croissance : les locuteurs bénévoles sont le canal d'acquisition côté offre.
