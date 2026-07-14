# 🚀 Deployment Guide — Vers le Québec

*🇫🇷 [Version française ici → DEPLOY_GUIDE.fr.md](./DEPLOY_GUIDE.fr.md)*

This guide assumes **zero deployment experience**. Every concept is explained before it's used. If you follow it top to bottom, you'll go from "a folder of code on my laptop" to "a real website anyone can visit."

---

## 1. What you're actually deploying

Vers le Québec isn't one thing — it's **three things that talk to each other**:

| Piece | What it is | Real-world analogy |
|---|---|---|
| **The app** (Next.js) | The program that builds every page, checks passwords, runs the logic | The restaurant kitchen |
| **The database** (PostgreSQL) | Where all data lives: accounts, lessons, bookings, messages, XP | The restaurant's filing cabinet |
| **File storage** (S3-type) | Where uploaded audio files live (homework recordings, pronunciation clips) | The restaurant's walk-in freezer |

There are also **optional add-ons** you can plug in later: an Anthropic API key (makes the AI tutor "Léa" real instead of scripted), your pronunciation analysis service, a TURN server (helps calls work on strict office networks), and Stripe (real payments). **The app runs fine without any of them** — every one has a built-in demo fallback.

> 💡 **Concept: What does "deploying" mean?**
> Right now the code only runs on a computer that has it. Deploying means putting it on a computer that is **always on, always connected to the internet, and reachable by a web address**. Companies rent you such computers; we'll use two beginner-friendly ones: **Vercel** and **Fly.io**.

---

## 2. The concepts you'll meet (5-minute read)

**Server** — a computer in a data centre that runs your app 24/7. You never see it; you control it through a website or small commands.

**Database** — a highly organized data store. The app asks it questions ("what are Sami's due flashcards?") thousands of times a day. It must also live in the cloud, close to the app.

**Environment variables** — the app's **settings sheet**: a list of `NAME="value"` pairs the app reads when it starts. Passwords and keys go here instead of in the code, so the code can be shared safely. Locally they live in a file called `.env`; in the cloud you type them into a dashboard or a command. Changing them never requires changing code.

**Secret** — an environment variable that must stay private (database password, API key). Treat these like house keys: never email them, never put them in the code, never screenshot them.

**Object storage (S3-type)** — a bottomless cloud folder for files, invented by Amazon (S3) and now offered compatibly by many providers (Cloudflare R2, Tigris…). We need it because cloud servers are **disposable** — they can be wiped and recreated at any moment, so files written to their own disk vanish. The app already knows how to use it: set the `S3_*` variables and every upload goes there automatically.

**Domain & DNS** — a domain is your address (`verslequebec.ca`); DNS is the phone book that maps that address to your server. Both hosts give you a free temporary address (`something.vercel.app` / `something.fly.dev`), so a custom domain is optional.

**HTTPS** — the padlock; encrypted traffic. Both hosts set it up automatically. It also matters technically: **browsers only allow microphone access on HTTPS pages**, and this app records audio and makes calls.

**Build** — the step that translates the human-written code into the optimized version servers run. You'll see the word in logs; if a build "fails," nothing changed on your live site — the old version keeps running.

---

## 3. Part 0 — Run it on your own computer first

Do this once even if you plan to deploy immediately. It proves the code works and teaches you the moving parts risk-free.

### 3.1 Install the two tools

1. **Node.js 20** — the engine that runs JavaScript outside a browser. Download the "LTS" version at <https://nodejs.org> and install with all defaults.
2. **Docker Desktop** — a tool that runs mini pre-packaged computers ("containers") on your machine. We use it for **one thing only** locally: running PostgreSQL without installing it. Get it at <https://www.docker.com/products/docker-desktop/>, install, and open it once.

> 💡 To type the commands below: on Mac open **Terminal**, on Windows open **PowerShell**. Type each line and press Enter. Lines starting with `#` are comments — don't type those.

### 3.2 Start everything

Open a terminal **inside the project folder** (on Mac/Windows you can usually right-click the folder → "Open in Terminal"), then:

```bash
# 1. Create your local settings sheet from the template
cp .env.example .env

# 2. Start the database (a PostgreSQL container in Docker)
docker compose up -d db

# 3. Download the app's building blocks (~2 min the first time)
npm install

# 4. Create the database tables from the blueprint in prisma/schema.prisma
npm run db:push

# 5. Fill the database with the 24 lessons + demo accounts
npm run db:seed

# 6. Start the app
npm run dev
```

Open <http://localhost:3000> — that address means "this machine, door 3000." Log in with any demo account (password `demo1234`):

| Email | Role |
|---|---|
| `apprenant@demo.ca` | Learner (already onboarded) |
| `prof@demo.ca`, `prof2@`, `prof3@`, `prof4@` | Teachers with schedules |
| `locuteur@demo.ca` | Community speaker for practice calls |

**Try a real call**: open a second browser (or a private window), log in as `locuteur@demo.ca`, go to *Espace locuteur* → "Me mettre en ligne." In the first browser as `apprenant@demo.ca`, go to *Parler* and call them. Answer in the second window. You're on a live WebRTC call between two tabs.

To stop: press `Ctrl+C` in the terminal, and `docker compose down` to stop the database.

---

## 4. Choose your deployment path

| | **Path A — Vercel** (recommended first deploy) | **Path B — Fly.io** |
|---|---|---|
| Difficulty | ★☆☆ mostly clicking | ★★☆ a few commands |
| How it works | Made by Next.js's creators; connect GitHub, it builds & hosts automatically | You ship the included Docker "recipe" to servers you control |
| Database | Add-on marketplace (Neon Postgres, free tier) | Fly's own Postgres, one command |
| File storage | **Required**: Cloudflare R2 or any S3 (servers have no disk) | Tigris (built-in S3) **or** a persistent disk |
| Montréal servers | No (closest: US East) | **Yes** — region `yul` 🍁 |
| Free tier | Generous | Small apps ≈ free–$5/mo |

Both paths need your code on **GitHub** first (a free storage/history service for code): create an account at <https://github.com>, click **New repository**, name it, then follow GitHub's "push an existing folder" instructions shown on the empty repo page. **Never commit your `.env` file** — the included `.gitignore` already prevents this.

---

## 5. Path A — Vercel, step by step

### A1. Create the database (Neon)

1. Sign up at <https://neon.tech> (free). Create a project — pick the region closest to Montréal (US East).
2. Neon shows a **connection string** starting with `postgresql://…`. That single line contains the address, username and password of your cloud database. Copy it somewhere safe — this becomes your `DATABASE_URL`.

### A2. Create the file storage (Cloudflare R2)

1. Sign up at <https://cloudflare.com> → in the dashboard, open **R2** (free tier: 10 GB).
2. **Create bucket** — name it e.g. `vlq-audio`. A *bucket* is just a named cloud folder.
3. In the bucket's **Settings**, enable **Public access** (r2.dev subdomain) and copy the public URL — this is `S3_PUBLIC_URL` (learners' browsers fetch audio from it).
4. Back in R2 → **Manage R2 API Tokens** → create a token with *Object Read & Write*. Copy the **Access Key ID** → `S3_ACCESS_KEY_ID`, the **Secret Access Key** → `S3_SECRET_ACCESS_KEY`, and the **endpoint** URL shown (`https://<accountid>.r2.cloudflarestorage.com`) → `S3_ENDPOINT`. Set `S3_BUCKET=vlq-audio` and `S3_REGION=auto`.

### A3. Deploy the app

1. Sign up at <https://vercel.com> **with your GitHub account** → **Add New → Project** → pick your repository. Vercel auto-detects Next.js.
2. Before clicking Deploy, open **Environment Variables** and add (see the reference table in §7):
   `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and the six `S3_*` values.
   * `NEXTAUTH_SECRET` is a random password that signs login cookies. Generate one: Mac/Linux run `openssl rand -base64 32`; or use any long random string from a password manager.
   * `NEXTAUTH_URL`: your future site address. First deploy: put `https://YOUR-PROJECT.vercel.app` (you can correct it after you see the real URL, then redeploy).
3. Click **Deploy** and watch the build log (~2 min).

### A4. Create the tables and seed content (one time)

Your cloud database is empty. From your own computer, point the tools at the cloud database for one moment:

```bash
# Mac/Linux (paste your real Neon string)
DATABASE_URL="postgresql://…neon.tech/…" npm run db:push
DATABASE_URL="postgresql://…neon.tech/…" npm run db:seed
```
```powershell
# Windows PowerShell
$env:DATABASE_URL="postgresql://…neon.tech/…"; npm run db:push; npm run db:seed
```

Visit `https://YOUR-PROJECT.vercel.app`, log in as a demo account. **You're live.** 🎉

---

## 6. Path B — Fly.io, step by step

The project already contains the two files Fly needs: `Dockerfile` (the recipe to package the app) and `fly.toml` (Fly's settings, preset to Montréal).

### B1. Install the Fly command and sign up

```bash
# Mac/Linux
curl -L https://fly.io/install.sh | sh
# Windows PowerShell
pwsh -Command "iwr https://fly.io/install.ps1 -useb | iex"

fly auth signup     # or: fly auth login
```

### B2. Create the app and its database

```bash
# In the project folder. First, edit fly.toml: replace "vers-le-quebec-CHANGE-MOI"
# with a unique name of yours (it becomes your address: NAME.fly.dev).
fly apps create YOUR-APP-NAME

# A managed PostgreSQL in Montréal:
fly postgres create --name YOUR-APP-NAME-db --region yul
# Wire it to the app — this sets DATABASE_URL for you automatically:
fly postgres attach YOUR-APP-NAME-db --app YOUR-APP-NAME
```

### B3. Set the secrets

```bash
fly secrets set \
  NEXTAUTH_SECRET="$(openssl rand -base64 32)" \
  NEXTAUTH_URL="https://YOUR-APP-NAME.fly.dev" \
  --app YOUR-APP-NAME
```

**File storage, pick one:**
* **Option A — Tigris (recommended)**: run `fly storage create --app YOUR-APP-NAME`. Fly creates an S3 bucket and prints credentials; set them as secrets using the same names the app expects: `fly secrets set S3_BUCKET=… S3_ENDPOINT=… S3_ACCESS_KEY_ID=… S3_SECRET_ACCESS_KEY=… S3_REGION=auto S3_PUBLIC_URL=…`.
* **Option B — persistent disk (simplest)**: `fly volumes create uploads --region yul --size 1`, then un-comment the three `[mounts]` lines at the bottom of `fly.toml`. Audio then survives restarts on a real disk. (Limits you to one machine — fine to start.)

### B4. Deploy, then seed

```bash
fly deploy          # builds the Dockerfile and ships it (~3-5 min)
```

To fill the empty cloud database, open a **secure tunnel** from your computer to it, then run the seed locally through the tunnel:

```bash
fly proxy 5433 -a YOUR-APP-NAME-db        # keep this running…
# …in a SECOND terminal (password is printed when you created the db;
#  retrieve users with: fly postgres users list -a YOUR-APP-NAME-db):
DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5433/YOUR_APP_NAME?sslmode=disable" npm run db:push
DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5433/YOUR_APP_NAME?sslmode=disable" npm run db:seed
```

Open `https://YOUR-APP-NAME.fly.dev`. **You're live from Montréal.** 🍁

---

## 7. Environment variables — full reference

| Variable | Required? | What it is & where to get it |
|---|---|---|
| `DATABASE_URL` | ✅ | The database's full address+credentials. From Neon / `fly postgres attach` / your provider. |
| `NEXTAUTH_SECRET` | ✅ | Random string signing login cookies. Generate: `openssl rand -base64 32`. Changing it logs everyone out. |
| `NEXTAUTH_URL` | ✅ | Your site's public address, incl. `https://`. |
| `S3_BUCKET`, `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_URL` | ✅ in production* | Object storage settings from R2/Tigris/S3. *Without them the app writes to its own disk — fine locally, data-loss risk on Vercel/Fly unless you mounted a volume (Fly Option B). |
| `ANTHROPIC_API_KEY` | Optional | Turns Léa (AI tutor) and AI pronunciation coaching real. Get one at <https://console.anthropic.com> (paid per use, cents per conversation). Without it: scripted demo replies. |
| `ANTHROPIC_MODEL` | Optional | Defaults to `claude-sonnet-4-6`. |
| `MFA_SERVICE_URL` | Optional | URL of your FastAPI + Montreal Forced Aligner service for true phoneme-level scoring. Without it: Claude-with-transcript, then simulated analysis. |
| `TURN_URL`, `TURN_USERNAME`, `TURN_PASSWORD` | Optional | A TURN server relays calls when strict firewalls block direct connections (~10-15 % of corporate networks). Easiest: create a free project at <https://metered.ca> or run `coturn`. Without it, calls still work on most home networks via free STUN. |

To change a variable later: Vercel → Project → Settings → Environment Variables → edit → **Redeploy**. Fly → `fly secrets set NAME="value"` (redeploys automatically).

---

## 8. Going-live checklist

1. **Remove or re-password the demo accounts** — everyone reading this README knows `demo1234`. Either delete them in the database (`npx prisma studio` opens a friendly table editor) or change their passwords via each account's Settings.
2. **Set real `S3_*` variables** (unless Fly + volume).
3. **Backups**: Neon keeps automatic history on paid tiers; Fly Postgres has daily snapshots — check `fly postgres` docs. A manual export anytime: `pg_dump "$DATABASE_URL" > backup.sql`.
4. **Watch the logs** the first days: Vercel → project → *Logs*; Fly → `fly logs`.
5. **Custom domain** (optional): buy one (Namecheap, Cloudflare, ~15 $/yr), add it in Vercel/Fly's *Domains* screen, and create the DNS record they display at your registrar. Then update `NEXTAUTH_URL` to the new address.
6. **Payments are demo**: the "Payer (démo)" button just flips a flag. Before charging money, implement Stripe Checkout at the marked swap point (`/api/bookings/[id]`, action `pay`).

---

## 9. What this costs (honest ballpark)

| Setup | Monthly |
|---|---|
| Vercel Hobby + Neon Free + R2 Free | **0 $** until real traffic |
| Fly.io small app + Fly Postgres + Tigris | **≈ 0–7 $** |
| Anthropic API (if enabled) | Pay-per-use; light usage is a few $ |
| Custom domain | ≈ 1.25 $ (15 $/yr) |

---

## 10. When something goes wrong

| Symptom | Likely cause → fix |
|---|---|
| Build fails mentioning **Prisma** | `prisma generate` didn't run. Vercel: it's in `postinstall`, check the log. Docker: the included Dockerfile runs it — don't remove that line. |
| Site loads but **login always bounces back** | `NEXTAUTH_URL` doesn't match the real address, or `NEXTAUTH_SECRET` missing. Fix the variable, redeploy. |
| "**Can't reach database server**" | Wrong `DATABASE_URL`, or the db is asleep (Neon free tier wakes in ~1 s — just retry), or you skipped `db:push`. |
| Uploads/recordings **disappear after a while** | You're on ephemeral disk. Set the `S3_*` variables (or Fly volume). |
| **Microphone never asks for permission** | You're on `http://`. Mic and calls require HTTPS (automatic on vercel.app/fly.dev). |
| Calls connect on home Wi-Fi but **fail at an office** | Strict firewall. Add a TURN server (§7) — the app picks it up automatically. |
| AI tutor gives the **same 3 canned replies** | No `ANTHROPIC_API_KEY` set — that's the intended demo mode. |

---

## 11. Updating the app later

```bash
git add -A && git commit -m "describe your change" && git push
```
Vercel redeploys automatically on every push. On Fly, run `fly deploy`. If you changed `prisma/schema.prisma`, also run `db:push` against the production database (same technique as the seeding step). Deploys are zero-downtime: the old version serves until the new one is ready.

Bonne mise en ligne! ⚜
