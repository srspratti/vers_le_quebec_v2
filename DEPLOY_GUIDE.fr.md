# 🚀 Guide de déploiement — Vers le Québec

*🇬🇧 [English version here → DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md)*

Ce guide suppose **zéro expérience en déploiement**. Chaque concept est expliqué avant d'être utilisé. En le suivant du début à la fin, tu passes de « un dossier de code sur mon portable » à « un vrai site web que n'importe qui peut visiter ».

---

## 1. Qu'est-ce qu'on déploie, au juste?

Vers le Québec, ce n'est pas une seule chose — c'est **trois morceaux qui se parlent** :

| Morceau | C'est quoi | Image concrète |
|---|---|---|
| **L'application** (Next.js) | Le programme qui construit chaque page, vérifie les mots de passe, exécute la logique | La cuisine du restaurant |
| **La base de données** (PostgreSQL) | Là où vivent toutes les données : comptes, leçons, réservations, messages, XP | Le classeur du restaurant |
| **Le stockage de fichiers** (type S3) | Là où vivent les fichiers audio téléversés (devoirs, essais de prononciation) | La chambre froide |

Il y a aussi des **options branchables** plus tard : une clé API Anthropic (rend le tuteur IA « Léa » vraiment intelligent au lieu de scripté), ton service d'analyse de prononciation, un serveur TURN (aide les appels sur les réseaux d'entreprise stricts) et Stripe (vrais paiements). **L'app fonctionne très bien sans aucune de ces options** — chacune a un mode démo intégré.

> 💡 **Concept : « déployer », ça veut dire quoi?**
> En ce moment, le code ne roule que sur un ordinateur qui l'a. Déployer, c'est le mettre sur un ordinateur **toujours allumé, toujours branché à Internet, et joignable par une adresse web**. Des compagnies te louent ce genre d'ordinateur; on va utiliser deux options faciles pour débuter : **Vercel** et **Fly.io**.

---

## 2. Les concepts que tu vas croiser (5 minutes de lecture)

**Serveur** — un ordinateur dans un centre de données qui fait rouler ton app 24/7. Tu ne le vois jamais; tu le contrôles par un site web ou de petites commandes.

**Base de données** — un entrepôt de données ultra-organisé. L'app lui pose des questions (« quelles cartes Sami doit-il réviser? ») des milliers de fois par jour. Elle doit aussi vivre dans le nuage, proche de l'app.

**Variables d'environnement** — la **feuille de réglages** de l'app : une liste de paires `NOM="valeur"` que l'app lit au démarrage. Les mots de passe et les clés vont là plutôt que dans le code, pour que le code puisse être partagé sans danger. En local, elles vivent dans un fichier `.env`; dans le nuage, tu les tapes dans un tableau de bord ou une commande. Les changer ne demande jamais de toucher au code.

**Secret** — une variable d'environnement qui doit rester privée (mot de passe de la base, clé API). Traite ça comme tes clés de maison : jamais par courriel, jamais dans le code, jamais en capture d'écran.

**Stockage objet (type S3)** — un dossier infonuagique sans fond pour les fichiers, inventé par Amazon (S3) et offert de façon compatible par plein de fournisseurs (Cloudflare R2, Tigris…). On en a besoin parce que les serveurs nuagiques sont **jetables** — ils peuvent être effacés et recréés n'importe quand, donc les fichiers écrits sur leur propre disque disparaissent. L'app sait déjà s'en servir : remplis les variables `S3_*` et chaque téléversement s'y retrouve automatiquement.

**Domaine et DNS** — le domaine, c'est ton adresse (`verslequebec.ca`); le DNS, c'est le bottin qui relie cette adresse à ton serveur. Les deux hébergeurs donnent une adresse temporaire gratuite (`quelquechose.vercel.app` / `quelquechose.fly.dev`), donc le domaine personnalisé est optionnel.

**HTTPS** — le petit cadenas; le trafic chiffré. Les deux hébergeurs s'en occupent automatiquement. C'est aussi technique : **les navigateurs n'autorisent le micro que sur des pages HTTPS**, et cette app enregistre de l'audio et fait des appels.

**Build (compilation)** — l'étape qui traduit le code écrit par des humains en version optimisée que les serveurs exécutent. Tu verras le mot dans les journaux; si un build « échoue », rien n'a changé sur ton site en ligne — l'ancienne version continue de rouler.

---

## 3. Partie 0 — Fais-le d'abord rouler sur ton propre ordi

Fais ça une fois, même si tu comptes déployer tout de suite. Ça prouve que le code fonctionne et ça t'apprend les morceaux sans aucun risque.

### 3.1 Installe les deux outils

1. **Node.js 20** — le moteur qui exécute du JavaScript hors navigateur. Télécharge la version « LTS » sur <https://nodejs.org> et installe avec les choix par défaut.
2. **Docker Desktop** — un outil qui fait rouler des mini-ordinateurs pré-emballés (« conteneurs ») sur ta machine. On s'en sert pour **une seule chose** en local : faire tourner PostgreSQL sans l'installer. Va sur <https://www.docker.com/products/docker-desktop/>, installe, ouvre-le une fois.

> 💡 Pour taper les commandes : sur Mac, ouvre **Terminal**; sur Windows, **PowerShell**. Tape chaque ligne puis Entrée. Les lignes qui commencent par `#` sont des commentaires — ne les tape pas.

### 3.2 Démarre le tout

Ouvre un terminal **dans le dossier du projet** (Mac/Windows : souvent clic droit sur le dossier → « Ouvrir dans le terminal »), puis :

```bash
# 1. Crée ta feuille de réglages locale à partir du modèle
cp .env.example .env

# 2. Démarre la base de données (un conteneur PostgreSQL dans Docker)
docker compose up -d db

# 3. Télécharge les blocs de construction de l'app (~2 min la première fois)
npm install

# 4. Crée les tables selon le plan dans prisma/schema.prisma
npm run db:push

# 5. Remplit la base : 24 unités + comptes démo
npm run db:seed

# 6. Démarre l'app
npm run dev
```

Ouvre <http://localhost:3000> — cette adresse veut dire « cette machine-ci, porte 3000 ». Connecte-toi avec un compte démo (mot de passe `demo1234`) :

| Courriel | Rôle |
|---|---|
| `apprenant@demo.ca` | Apprenant (profil déjà complété) |
| `prof@demo.ca`, `prof2@`, `prof3@`, `prof4@` | Profs avec horaires |
| `locuteur@demo.ca` | Locuteur communautaire pour les appels |

**Teste un vrai appel** : ouvre un deuxième navigateur (ou une fenêtre privée), connecte-toi comme `locuteur@demo.ca`, va dans *Espace locuteur* → « Me mettre en ligne ». Dans le premier navigateur comme `apprenant@demo.ca`, va dans *Parler* et appelle-le. Réponds dans la deuxième fenêtre. Te voilà en appel WebRTC entre deux onglets.

Pour arrêter : `Ctrl+C` dans le terminal, puis `docker compose down` pour éteindre la base.

---

## 4. Choisis ton chemin de déploiement

| | **Chemin A — Vercel** (recommandé pour un premier déploiement) | **Chemin B — Fly.io** |
|---|---|---|
| Difficulté | ★☆☆ surtout des clics | ★★☆ quelques commandes |
| Comment ça marche | Fait par les créateurs de Next.js; tu connectes GitHub, ça compile et héberge tout seul | Tu expédies la « recette » Docker incluse vers des serveurs que tu contrôles |
| Base de données | Marché d'extensions (Neon Postgres, palier gratuit) | Postgres de Fly, une commande |
| Stockage de fichiers | **Obligatoire** : Cloudflare R2 ou tout S3 (les serveurs n'ont pas de disque) | Tigris (S3 intégré) **ou** un disque persistant |
| Serveurs à Montréal | Non (le plus proche : est des É.-U.) | **Oui** — région `yul` 🍁 |
| Gratuité | Généreuse | Petites apps ≈ gratuit à 5 $/mois |

Les deux chemins demandent d'abord ton code sur **GitHub** (un service gratuit de stockage et d'historique pour le code) : crée un compte sur <https://github.com>, clique **New repository**, nomme-le, puis suis les instructions « push an existing folder » affichées sur la page du dépôt vide. **Ne mets jamais ton fichier `.env` sur GitHub** — le `.gitignore` inclus l'empêche déjà.

---

## 5. Chemin A — Vercel, étape par étape

### A1. Crée la base de données (Neon)

1. Inscris-toi sur <https://neon.tech> (gratuit). Crée un projet — choisis la région la plus proche de Montréal (US East).
2. Neon affiche une **chaîne de connexion** qui commence par `postgresql://…`. Cette seule ligne contient l'adresse, l'utilisateur et le mot de passe de ta base infonuagique. Copie-la en lieu sûr — ce sera ton `DATABASE_URL`.

### A2. Crée le stockage de fichiers (Cloudflare R2)

1. Inscris-toi sur <https://cloudflare.com> → dans le tableau de bord, ouvre **R2** (palier gratuit : 10 Go).
2. **Create bucket** — nomme-le p. ex. `vlq-audio`. Un *bucket*, c'est juste un dossier nuagique avec un nom.
3. Dans **Settings** du bucket, active **Public access** (sous-domaine r2.dev) et copie l'URL publique — c'est `S3_PUBLIC_URL` (les navigateurs des apprenants y chargent l'audio).
4. Retour dans R2 → **Manage R2 API Tokens** → crée un jeton *Object Read & Write*. Copie le **Access Key ID** → `S3_ACCESS_KEY_ID`, le **Secret Access Key** → `S3_SECRET_ACCESS_KEY`, et l'**endpoint** affiché (`https://<idcompte>.r2.cloudflarestorage.com`) → `S3_ENDPOINT`. Mets `S3_BUCKET=vlq-audio` et `S3_REGION=auto`.

### A3. Déploie l'app

1. Inscris-toi sur <https://vercel.com> **avec ton compte GitHub** → **Add New → Project** → choisis ton dépôt. Vercel détecte Next.js tout seul.
2. Avant de cliquer Deploy, ouvre **Environment Variables** et ajoute (voir le tableau de référence au §7) :
   `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, et les six valeurs `S3_*`.
   * `NEXTAUTH_SECRET` est un mot de passe aléatoire qui signe les témoins de connexion. Pour en générer un : Mac/Linux, `openssl rand -base64 32`; ou n'importe quelle longue chaîne aléatoire d'un gestionnaire de mots de passe.
   * `NEXTAUTH_URL` : l'adresse publique future du site. Premier déploiement : mets `https://TON-PROJET.vercel.app` (tu pourras la corriger après avoir vu la vraie adresse, puis redéployer).
3. Clique **Deploy** et regarde le journal de build (~2 min).

### A4. Crée les tables et le contenu (une seule fois)

Ta base nuagique est vide. Depuis ton propre ordi, pointe les outils vers la base du nuage un instant :

```bash
# Mac/Linux (colle ta vraie chaîne Neon)
DATABASE_URL="postgresql://…neon.tech/…" npm run db:push
DATABASE_URL="postgresql://…neon.tech/…" npm run db:seed
```
```powershell
# Windows PowerShell
$env:DATABASE_URL="postgresql://…neon.tech/…"; npm run db:push; npm run db:seed
```

Visite `https://TON-PROJET.vercel.app`, connecte-toi avec un compte démo. **T'es en ligne.** 🎉

---

## 6. Chemin B — Fly.io, étape par étape

Le projet contient déjà les deux fichiers dont Fly a besoin : `Dockerfile` (la recette pour emballer l'app) et `fly.toml` (les réglages de Fly, préréglés sur Montréal).

### B1. Installe la commande Fly et inscris-toi

```bash
# Mac/Linux
curl -L https://fly.io/install.sh | sh
# Windows PowerShell
pwsh -Command "iwr https://fly.io/install.ps1 -useb | iex"

fly auth signup     # ou : fly auth login
```

### B2. Crée l'app et sa base de données

```bash
# Dans le dossier du projet. D'abord, édite fly.toml : remplace
# "vers-le-quebec-CHANGE-MOI" par un nom unique (ce sera ton adresse : NOM.fly.dev).
fly apps create TON-NOM-D-APP

# Une PostgreSQL gérée, à Montréal :
fly postgres create --name TON-NOM-D-APP-db --region yul
# Branche-la à l'app — ça règle DATABASE_URL pour toi automatiquement :
fly postgres attach TON-NOM-D-APP-db --app TON-NOM-D-APP
```

### B3. Règle les secrets

```bash
fly secrets set \
  NEXTAUTH_SECRET="$(openssl rand -base64 32)" \
  NEXTAUTH_URL="https://TON-NOM-D-APP.fly.dev" \
  --app TON-NOM-D-APP
```

**Stockage de fichiers, choisis une option :**
* **Option A — Tigris (recommandée)** : lance `fly storage create --app TON-NOM-D-APP`. Fly crée un bucket S3 et affiche les identifiants; enregistre-les comme secrets avec les noms que l'app attend : `fly secrets set S3_BUCKET=… S3_ENDPOINT=… S3_ACCESS_KEY_ID=… S3_SECRET_ACCESS_KEY=… S3_REGION=auto S3_PUBLIC_URL=…`.
* **Option B — disque persistant (la plus simple)** : `fly volumes create uploads --region yul --size 1`, puis décommente les trois lignes `[mounts]` au bas de `fly.toml`. L'audio survit alors aux redémarrages sur un vrai disque. (Limite à une machine — parfait pour commencer.)

### B4. Déploie, puis remplis la base

```bash
fly deploy          # compile le Dockerfile et l'expédie (~3-5 min)
```

Pour remplir la base vide, ouvre un **tunnel sécurisé** entre ton ordi et elle, puis lance le seed localement à travers le tunnel :

```bash
fly proxy 5433 -a TON-NOM-D-APP-db        # laisse ça rouler…
# …dans un DEUXIÈME terminal (le mot de passe s'est affiché à la création;
#  au besoin : fly postgres users list -a TON-NOM-D-APP-db) :
DATABASE_URL="postgresql://postgres:MOTDEPASSE@localhost:5433/TON_NOM_D_APP?sslmode=disable" npm run db:push
DATABASE_URL="postgresql://postgres:MOTDEPASSE@localhost:5433/TON_NOM_D_APP?sslmode=disable" npm run db:seed
```

Ouvre `https://TON-NOM-D-APP.fly.dev`. **T'es en ligne, depuis Montréal.** 🍁

---

## 7. Variables d'environnement — référence complète

| Variable | Requise? | C'est quoi et où la trouver |
|---|---|---|
| `DATABASE_URL` | ✅ | L'adresse complète + identifiants de la base. Donnée par Neon / `fly postgres attach` / ton fournisseur. |
| `NEXTAUTH_SECRET` | ✅ | Chaîne aléatoire qui signe les témoins de connexion. Générer : `openssl rand -base64 32`. La changer déconnecte tout le monde. |
| `NEXTAUTH_URL` | ✅ | L'adresse publique du site, avec `https://`. |
| `S3_BUCKET`, `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_URL` | ✅ en production* | Réglages du stockage objet (R2/Tigris/S3). *Sans elles, l'app écrit sur son propre disque — correct en local, risque de perte sur Vercel/Fly sauf avec un volume monté (Option B de Fly). |
| `ANTHROPIC_API_KEY` | Optionnelle | Rend Léa (tuteur IA) et le coaching de prononciation vraiment intelligents. Sur <https://console.anthropic.com> (facturé à l'usage, quelques sous par conversation). Sans clé : réponses démo scriptées. |
| `ANTHROPIC_MODEL` | Optionnelle | Par défaut : `claude-sonnet-4-6`. |
| `MFA_SERVICE_URL` | Optionnelle | URL de ton service FastAPI + Montreal Forced Aligner pour un vrai score phonème par phonème. Sans elle : Claude + transcript, puis analyse simulée. |
| `TURN_URL`, `TURN_USERNAME`, `TURN_PASSWORD` | Optionnelles | Un serveur TURN relaie les appels quand des pare-feu stricts bloquent la connexion directe (~10-15 % des réseaux d'entreprise). Le plus simple : un projet gratuit sur <https://metered.ca>, ou `coturn`. Sans TURN, les appels marchent quand même sur la plupart des réseaux résidentiels via STUN gratuit. |

Changer une variable plus tard : Vercel → Project → Settings → Environment Variables → modifier → **Redeploy**. Fly → `fly secrets set NOM="valeur"` (redéploie automatiquement).

---

## 8. Liste de contrôle avant le vrai lancement

1. **Supprime ou change les comptes démo** — tout le monde qui lit le README connaît `demo1234`. Supprime-les dans la base (`npx prisma studio` ouvre un éditeur de tables convivial) ou change leurs mots de passe via les Réglages de chaque compte.
2. **Mets les vraies variables `S3_*`** (sauf Fly + volume).
3. **Sauvegardes** : Neon garde un historique automatique sur les paliers payants; Fly Postgres a des instantanés quotidiens — vérifie la doc `fly postgres`. Export manuel n'importe quand : `pg_dump "$DATABASE_URL" > sauvegarde.sql`.
4. **Surveille les journaux** les premiers jours : Vercel → projet → *Logs*; Fly → `fly logs`.
5. **Domaine personnalisé** (optionnel) : achètes-en un (Namecheap, Cloudflare, ~20 $/an), ajoute-le dans l'écran *Domains* de Vercel/Fly, et crée chez ton registraire l'enregistrement DNS qu'ils affichent. Mets ensuite `NEXTAUTH_URL` à jour.
6. **Les paiements sont en mode démo** : le bouton « Payer (démo) » ne fait que basculer un indicateur. Avant de charger de l'argent, implémente Stripe Checkout au point de branchement indiqué (`/api/bookings/[id]`, action `pay`).

---

## 9. Combien ça coûte (ordre de grandeur honnête)

| Montage | Par mois |
|---|---|
| Vercel Hobby + Neon gratuit + R2 gratuit | **0 $** jusqu'au vrai trafic |
| Fly.io petite app + Fly Postgres + Tigris | **≈ 0–7 $** |
| API Anthropic (si activée) | À l'usage; usage léger = quelques dollars |
| Domaine personnalisé | ≈ 1,50 $ (20 $/an) |

---

## 10. Quand ça va mal

| Symptôme | Cause probable → correctif |
|---|---|
| Le build échoue en mentionnant **Prisma** | `prisma generate` n'a pas roulé. Vercel : c'est dans `postinstall`, vérifie le journal. Docker : le Dockerfile inclus l'exécute — n'enlève pas cette ligne. |
| Le site charge mais **la connexion rebondit toujours** | `NEXTAUTH_URL` ne correspond pas à la vraie adresse, ou `NEXTAUTH_SECRET` absent. Corrige la variable, redéploie. |
| « **Can't reach database server** » | Mauvais `DATABASE_URL`, ou la base dort (le palier gratuit Neon se réveille en ~1 s — réessaie), ou tu as sauté `db:push`. |
| Les téléversements **disparaissent après un moment** | T'es sur un disque éphémère. Règle les variables `S3_*` (ou un volume Fly). |
| **Le micro ne demande jamais la permission** | T'es en `http://`. Micro et appels exigent HTTPS (automatique sur vercel.app / fly.dev). |
| Les appels marchent à la maison mais **échouent au bureau** | Pare-feu strict. Ajoute un serveur TURN (§7) — l'app le prend automatiquement. |
| Le tuteur IA donne **les 3 mêmes réponses en boucle** | Pas de `ANTHROPIC_API_KEY` — c'est le mode démo voulu. |

---

## 11. Mettre l'app à jour plus tard

```bash
git add -A && git commit -m "décris ton changement" && git push
```
Vercel redéploie automatiquement à chaque push. Sur Fly, lance `fly deploy`. Si tu as changé `prisma/schema.prisma`, roule aussi `db:push` contre la base de production (même technique que l'étape de seed). Les déploiements sont sans interruption : l'ancienne version sert jusqu'à ce que la nouvelle soit prête.

Bonne mise en ligne! ⚜
