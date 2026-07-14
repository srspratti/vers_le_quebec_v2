# ⚜ Vers le Québec — unified platform

*🇫🇷 [Version française → README.fr.md](./README.fr.md) · 📦 [Step-by-step deployment guide (beginner-friendly) → DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md)*

French the way it's spoken here, with real people. A single Next.js 14 app merging every product line:
an A1→B2 francisation curriculum, FSRS spaced repetition, Québécois listening and pronunciation tools,
a conjugation trainer (passé composé / VANDERTRAMP), prepositions, an AI tutor, a **teacher marketplace**
(video sessions, homework, Q&A) and **instant practice calls** with native speakers.

## Quick start

```bash
cp .env.example .env          # set NEXTAUTH_SECRET (openssl rand -base64 32)
docker compose up -d db       # local PostgreSQL 16
npm install
npm run db:push               # creates the schema
npm run db:seed               # 24 units + demo accounts
npm run dev                   # http://localhost:3000
```

**Demo accounts** (password `demo1234`):
- `apprenant@demo.ca` — learner (onboarded: A2, auditory, 3-day streak)
- `prof@demo.ca` (Marie-Ève, $40/h), `prof2@demo.ca` (Karim, $32/h), `prof3@demo.ca` (Sophie, $31/h), `prof4@demo.ca` (Julien, European French, $24/h)  
- `locuteur@demo.ca` — speaker for practice calls

**Test an end-to-end call**: open two browsers (or a private window).
1. `locuteur@demo.ca` → *Espace locuteur* → **Me mettre en ligne** (keep the page open).
2. `apprenant@demo.ca` → *Parler* → pick a duration → **Appeler**.
3. The speaker sees it ring, **Répondre** → WebRTC audio room (video can be enabled).

## Architecture

- **Next.js 14 (App Router) + TypeScript + Tailwind**, everything served by one service (no CORS).
- **PostgreSQL + Prisma**: multi-role users (LEARNER/TEACHER/SPEAKER), teacher profiles
  (rate, trial, weekly schedule), bookings with a full lifecycle, homework with text/audio feedback,
  question threads, practice calls, WebRTC signals, units/lessons/cards/progress.
- **NextAuth (credentials + JWT)**, bcrypt password hashing, route-protection middleware.
- **Homegrown FSRS** (`src/lib/fsrs.ts`): 4 grades (Again/Hard/Good/Easy), lazy cloning of
  template cards on first visit.
- **Product timezone: America/Toronto.** Teacher schedules are stored as local minutes and
  converted to UTC instants by `src/lib/mtl.ts` (14-day slot generation, conflicts excluded).
- **Peer-to-peer WebRTC calls** with database-polling signaling (`/api/rtc/[room]`), Google STUN,
  optional TURN via env. Speaker presence via heartbeat (25 s) + polling.
- **File storage** (`src/lib/storage.ts`): local `public/uploads` in dev, **S3-compatible**
  (Tigris/R2/MinIO/S3) as soon as `S3_BUCKET` is set — closes the "Vercel Blob/S3" TODO.
- **AI tutor** (`src/lib/ai.ts`): official Anthropic SDK (`ANTHROPIC_MODEL`, default `claude-sonnet-4-6`)
  with a **deterministic mock fallback** when no key is set — "mock first," nothing breaks offline.
- **Pronunciation analysis**: three-tier ladder — if `MFA_SERVICE_URL` is set, the request
  (text+audio+dialect) is forwarded to your existing FastAPI/Montreal Forced Aligner service;
  otherwise Claude coaching from a Web Speech transcript; otherwise a simulated analysis with
  Québécois phonetic tips (t͡s/d͡z affrication, lax [ɪ], long [ɑː], nasals).

## Merged from the Bilingue repo (integrated as-is, restyled)

- **QC / FR / BOTH dialect model** (replaces QC/EU) — "both" mode shows the two IPA columns side by side in every unit.
- **Onboarding questionnaire** (`/onboarding`): target accent, CEFR level, learning style, daily goal, motivation → learner profile.
- **Gamification**: XP and streak counted on Montréal days (`src/lib/gamify.ts`), shown on the dashboard. Scale: unit 25, quiz 10, card 2, pronunciation 5, message to Léa 1.
- **Léa, the AI tutor**: official Anthropic SDK, scenarios (café, grocery store, clinic, landlord, job interview…), **persisted conversations** (`ChatSession`/`ChatMessage`) with a per-message English translation.
- **Persisted pronunciation**: every attempt becomes a `Recording` (score + structured feedback), with in-page history.
- **Québec ⇄ France** (`/compare`): side-by-side `DialectEntry` items with IPA and TTS for both varieties.
- **Immersion** (`/immersion`), **Library** (`/library`), **Meetups** (`/events`, RSVP with capacity) — seed content ported and expanded.
- Route-protection **middleware** (next-auth), **zod** validation, Prisma `binaryTargets` including rhel (Vercel).
- Bilingue's static "tutors" became **real marketplace teachers**: Sophie Bélanger (QC) and Julien Moreau (FR) join Marie-Ève and Karim.

## Production swap points

| Topic | Current demo | Production |
|---|---|---|
| Payment | "Payer (démo)" button (`/api/bookings/[id]`, action `pay`) | Stripe Checkout + webhook → `paid=true` |
| Files | local disk | `S3_*` in env (Tigris on Fly, R2/S3 on Vercel) |
| Calls | P2P + STUN, 1.5 s polling | TURN server (`TURN_*` env, wired) or LiveKit; replace polling with WebSockets |
| Pronunciation | deterministic mock | `MFA_SERVICE_URL` → your MFA FastAPI service |
| Tutor | mock without key | `ANTHROPIC_API_KEY` |

## Deployment

👉 **The full guide, written for a non-technical reader (every concept explained), is in [DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md)** — two detailed paths: **Vercel** (Neon + Cloudflare R2) and **Fly.io** (Montréal region `yul`; the `Dockerfile` and `fly.toml` are already in the repo; Tigris or a persistent volume).

## Learning-style traceability (product merge)

- Vers le Québec (original app) → units 1-24, FSRS, shadowing, minimal pairs, dictations, pronunciation score, quiz.
- Prepositions suite → `/grammar/prepositions` (3 exercise sets + printable cheat sheet, print CSS).
- Passé composé trainer → `/conjugation` (VANDERTRAMP, switchers, past-participle agreement, savoir/connaître, tables, drills).
- Bilingue MVP → Next/Prisma/NextAuth stack, QC/FR/BOTH dialect, onboarding, XP/streak, Léa (persisted chat + translations), Recording, dialect comparison, immersion, library, meetups, middleware, zod.
- **New**: teacher marketplace (booking, homework, questions) + instant community calls.

## Monetization (sketch)

Free (A1 + tools + community calls) → **Plus $14/mo** (full curriculum, unlimited AI,
pronunciation analysis) → à-la-carte teacher sessions with a **15 % platform fee** (to implement
in the Stripe flow). Growth: volunteer speakers are the supply-side acquisition channel.

------------------

cd ~/vers-le-quebec

sed -i 's#postgres:16-alpine#docker.io/library/postgres:16-alpine#g' compose.yml

sed -i 's/"cniVersion": "1.0.0"/"cniVersion": "0.4.0"/g' \
~/.config/cni/net.d/vers-le-quebec_default.conflist

podman rm -f vers-le-quebec_db_1 2>/dev/null || true

podman pull docker.io/library/postgres:16-alpine

podman-compose up -d db

podman ps

podman logs vers-le-quebec_db_1

