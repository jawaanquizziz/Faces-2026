<div align="center">

<img src="faces_logo.jpg" alt="FACES 2026 Logo" width="120" style="border-radius: 20px;" />

# FACES 2026 — Invictus

### *Rise Beyond Limits* · Annual College Sports & Cultural Fest Platform

[![Next.js](https://img.shields.io/badge/Next.js-16.3-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

A full-stack festival management, event registration, team coordination, Razorpay & cash-desk payment, and live scoring platform built for **FACES 2026** (3-day fest · **Aug 19–21, 2026** · **49 verified events** across **Sports** & **Cultural** clubs).

[Live Visual Tour](#-website-showcase) • [Features](#-core-features--portals) • [Architecture](#-architecture--tech-stack) • [API Reference](#-api-endpoints) • [Setup & Deployment](#-getting-started)

</div>

---

## ✨ Overview

**FACES 2026** unifies every operational workflow of a college-wide sports and cultural festival into one high-contrast, dark-gold (`#07080a` / `#E99C05`) web application:

- **Mobile-first Student Portal** for browsing 49 Sports & Cultural events across Days 1–3, forming squads with **5-digit Team Codes**, paying via **Razorpay** or at the offline desk, and carrying a **Digital FACES Pass**.
- **Admin Command Center (`/oauthcouncil`)** for live KPI monitoring, bulk Excel event ingestion, club-wise revenue analytics, roster exports (**Excel / PDF / CSV**), dynamic feature flags, and cloud backup synchronization.
- **Offline Cash Collection POS Desk (`/offline`)** for on-campus registration verification, instant cash settlement, and real-time counter reconciliation.
- **Fairs & Rush Mania Arena Desk (`/fairs`)** for issuing ₹30 carnival play passes, scoring **6 Rush Mania sub-games**, and maintaining a live participant leaderboard.

---

## 📸 Website Showcase

### 1. Student Experience (Mobile-First Flow)

<table>
  <tr>
    <td align="center" width="33%">
      <strong>Authentication Portal (<code>/auth</code>)</strong><br/>
      <sub>Animated Invictus title, 7-digit Roll No login & student sign-up</sub><br/><br/>
      <img src="docs/images/01-auth-login.png" alt="FACES 2026 Auth Login Page" width="260" />
    </td>
    <td align="center" width="33%">
      <strong>Sports Events Timeline (<code>/</code>)</strong><br/>
      <sub>Day 1–3 pill switcher, live slot counters, branch & fee tags</sub><br/><br/>
      <img src="docs/images/02-events-sports.png" alt="FACES 2026 Sports Events Timeline" width="260" />
    </td>
    <td align="center" width="33%">
      <strong>Cultural Events Timeline (<code>/</code>)</strong><br/>
      <sub>Instant Sports / Cultural toggle with search & format filters</sub><br/><br/>
      <img src="docs/images/03-events-cultural.png" alt="FACES 2026 Cultural Events Timeline" width="260" />
    </td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" width="50%">
      <strong>Team & Event Registration Modal</strong><br/>
      <sub>Create a Team (generates 5-digit code) or Join a Team, squad roster & substitute inputs</sub><br/><br/>
      <img src="docs/images/04-register-modal.png" alt="FACES 2026 Event Registration Modal" width="280" />
    </td>
    <td align="center" width="50%">
      <strong>Student Profile & Digital Pass (<code>/profile</code>)</strong><br/>
      <sub>Unique FACES-XXXXX ID, DiceBear avatar, fee summary & event passes</sub><br/><br/>
      <img src="docs/images/05-profile-pass.png" alt="FACES 2026 Student Profile and Digital Pass" width="280" />
    </td>
  </tr>
</table>

### 2. Student Registration Manual (`/guide`)

<div align="center">
  <img src="docs/images/06-student-guide.png" alt="FACES 2026 Student Registration Guide" width="90%" />
  <br/><sub>Step-by-step interactive timeline manual covering account setup, team codes, payments, and pass receipts.</sub>
</div>

### 3. Operations & Command Portals

<table>
  <tr>
    <td align="center" width="50%">
      <strong>Admin Console — Events & KPIs (<code>/oauthcouncil</code>)</strong><br/>
      <sub>Live KPIs, Excel/PDF exports, bulk Excel import, capacity & slot controls</sub><br/><br/>
      <img src="docs/images/07-admin-events.png" alt="FACES 2026 Admin Events Dashboard" width="100%" />
    </td>
    <td align="center" width="50%">
      <strong>Admin Console — Clubs & Revenue Analytics</strong><br/>
      <sub>Per-club seat share, gross INR revenue breakdown, and expandable event lists</sub><br/><br/>
      <img src="docs/images/08-admin-clubs.png" alt="FACES 2026 Admin Clubs and Revenue Tab" width="100%" />
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <strong>Offline Cash Collection POS Desk (<code>/offline</code>)</strong><br/>
      <sub>Live financial cash audit, instant student lookup, and one-click cash settlement</sub><br/><br/>
      <img src="docs/images/09-offline-desk.png" alt="FACES 2026 Offline Cash Collection POS Desk" width="100%" />
    </td>
    <td align="center" width="50%">
      <strong>Fairs & Rush Mania Arena Desk (<code>/fairs</code>)</strong><br/>
      <sub>Play-pass issuance, 6-game points board, and live Rush Mania leaderboard</sub><br/><br/>
      <img src="docs/images/10-fairs-rush-mania.png" alt="FACES 2026 Fairs and Rush Mania Desk" width="100%" />
    </td>
  </tr>
</table>

---

## 🚀 Core Features & Portals

### 1. Student Portal (`/`, `/auth`, `/profile`, `/guide`)
- **Video Splash Intro (`SplashScreen`)**: Auto-playing `/splash-video.mp4` welcome intro with tap-to-skip and automatic transition to `/auth`.
- **Smart Authentication (`/auth`)**:
  - **Student Login**: 7-digit Roll Number + password.
  - **Student Registration**: Enforces 7-digit numeric Roll Number, 10-digit `+91` phone number, non-numeric full name, Branch selection (`CSE/IT`, `COMPS`, `EXTC`, `ELEC`, `MECH`), and personal email with real-time debounced duplicate checking (`/api/auth/check-duplicate`).
  - **Auto-Generated Password & 2-Step Verification**: Generates a secure password (`FXXX123!`) and presents a **"TAKE A SCREENSHOT NOW!"** confirmation card with one-click clipboard copy before finalizing registration.
  - **Staff Role Routing**: Logging in with the configured `ADMIN_EMAIL` routes to `/oauthcouncil`; logging in with `rushmania@faces` routes to `/fairs`.
- **Events Timeline Feed (`/`)**:
  - Toggle between **SPORTS** and **CULTURAL**, switch between **Day 1**, **Day 2**, and **Day 3**, search by title/venue/rules, and filter by **Solo**, **Duo**, or **Team** formats.
  - Real-time slot counts (`registeredCount / maxParticipants`), lock overlays (`CLOSED` when `isLocked`), and full-capacity alerts.
  - Persistent category and day selection via `sessionStorage`, plus an embedded `GuideModal` tutorial.
- **Team & Solo Registration (`RegisterModal`)**:
  - **Solo Events**: Editable contact prefill, time-slot/batch selection (when configured), and choice of **Online Payment (Razorpay)** or **Offline Cash Desk** (respecting global payment settings).
  - **Duo & Team Events**: **Create a Team** (generates a unique **5-digit Team Code**, supports main playing squad + substitutes, and live teammate autocomplete via `/api/students`) or **Join a Team** using a captain's 5-digit code (`/api/teams/lookup`).
  - Optional **Same-Department Enforcement** for sports teams when toggled in Admin Settings.
- **My Account & Digital Pass (`/profile`)**:
  - Displays deterministic `FACES-XXXXX` Festival ID, customizable **DiceBear Adventurer** avatar, and Payment Fee Summary (`Total`, `Paid`, `Pending`).
  - Dynamic event posters, team roster editor (`/api/teams/edit`), WhatsApp group join links, Razorpay checkout trigger, **Light/Dark/System-themed Printable Entry Pass Receipt**, and event unregistration.

### 2. Admin Command Center (`/oauthcouncil`)
Protected by HMAC-SHA256 `faces_admin_token` cookies and `ADMIN_SECRET`:
- **KPI Overview (`KpiGrid`)**: Total verified student profiles, reserved festival seats, and active Sports vs. Cultural event counts.
- **Events Tab**:
  - Grid & Table views with domain (`sports`/`cultural`), day (`1`/`2`/`3`), and search filters.
  - Create/Edit event modal (`AdminEventModal`), configurable time-slot batches (`AdminSlotModal`), lock/unlock registrations, and per-event participant roster view (`/oauthcouncil/events/[id]/participants`).
  - **Bulk Excel Import** (`/api/admin/events/import-excel`) supporting wipe-and-replace or upsert modes.
  - **One-Click Exports**: Single-event & all-events **Excel (`.xlsx`)** via SheetJS, **PDF** rosters via `jsPDF` + `jspdf-autotable`, and **Students CSV**.
- **Students Tab**: Searchable student directory with profile editing, admin password reset (`/api/admin/users/reset-password`), direct email dispatch (`/api/admin/users/send-email`), and account deletion.
- **Registrations Tab**: Per-event registration matrix with team roster inspection (`AdminTeamRosterModal`), payment status badges, and Excel/PDF downloads.
- **Clubs & Revenue Tab**: Aggregates seats, percentage share, and INR (`₹`) revenue across participating clubs (*Student Council*, *Manthan*, *Marathi Mandal*, *Green Club*, *Rhythm*, *Nrityanation*, *Debate Club*, *Cyber Cell*, *Drama Club*).
- **Settings Tab**:
  - Dynamic passwords for `/offline` and `/fairs` desks.
  - Registration & Payment controls: `enableOnlinePayment`, `preRegistrationOnly`, and `enforceSameDepartment`.
  - SMTP configuration & live test email sender (`/api/admin/settings/email`, `/api/admin/settings/email/test`).
  - Manual **Sync to Supabase Cloud** (`/api/admin/backup/sync-cloud`) and database reset tools.

### 3. Offline Cash Collection POS Desk (`/offline`)
Protected by `OFFLINE_SECRET` (`faces_offline_token`):
- **Live Desk Audit**: Real-time totals for offline cash collected, total paid passes, pending cash due, and expandable per-event financial breakdown.
- **High-Speed Student Lookup**: Search by Roll Number, Name, or Phone Number; press `Esc` to clear and advance to the next student in queue.
- **Instant Settlement**: Mark solo or team event registrations as paid in cash (`/api/offline/mark-paid`) or initiate an assisted Razorpay order (`/api/offline/razorpay/create-order` & `/verify`).

### 4. Fairs & Rush Mania Gaming Desk (`/fairs`)
Protected by `FAIRS_SECRET` (`faces_fairs_token`) or Admin auth:
- **Arena Telemetry**: Live counters for Total Play Sessions, Cash Collected (`₹30` per play), Total Points Awarded, and Unique Participants.
- **Pass Issuance & Sub-Game Scoring**: Look up a student, issue Rush Mania passes (`/api/fairs/mark-paid`), and assign scores across all **6 Rush Mania mini-games** (`/api/fairs/assign-points`):
  1. 🏓 **Ping Pong Challenge** (`ping-pong`)
  2. 🎯 **Can Knockdown Challenge** (`can-knockdown`)
  3. 💧 **Water Bottle Flip** (`water-bottle-flip`)
  4. ⚡ **Electric Buzz** (`electric-buzz`)
  5. ⭕ **Ring Toss Challenge** (`ring-toss`)
  6. 🏀 **Basket Toss** (`basket-toss`)
- **Live Leaderboard** (`/api/fairs/leaderboard`): Aggregates Rush Mania scores across festival days and ranks top participants.

---

## 🏗 Architecture & Tech Stack

### Production System Topology

```mermaid
flowchart LR
    Client["Student / Desk / Admin Browser"] --> Nginx["Nginx Reverse Proxy (:80 / :443)<br/>Gzip + Rate Limiting"]
    Nginx --> Next["Next.js 16 App (:3000)<br/>Standalone Node 22"]
    Next --> PG["PostgreSQL 16<br/>Primary Pool (pg)"]
    Next --> Redis["Redis 7 / Upstash<br/>Cache & Rate Limits"]
    Next -.->|"Fallback & Off-Peak Sync"| Supa["Supabase Cloud"]
    Next --> Rzp["Razorpay Checkout<br/>& Webhooks"]
    Next --> SMTP["Nodemailer SMTP<br/>Welcome & Receipt Emails"]
```

### Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & UI** | Next.js `16.3.0` (App Router, Turbopack, `standalone` output), React `19.2.4`, TypeScript `5`, Tailwind CSS `v4`, Lucide Icons |
| **Primary Database** | PostgreSQL `16-alpine` (`pg ^8.16.3`) with transactional pools & `supabase/migrations` (`000`–`004`) |
| **Cloud Backup / Fallback** | Supabase (`@supabase/supabase-js ^2.112.2`, `@supabase/ssr ^0.12.4`) + off-peak sync (`scripts/cloud-backup-cron.ts`) |
| **Cache & Rate Limiting** | Redis `7-alpine` (`ioredis ^5.6.1`) / Upstash (`@upstash/redis ^1.38.2`) with in-memory fallback (`app/lib/rateLimit.ts`) |
| **Payments** | Razorpay server-side order creation, HMAC-SHA256 verification, and webhook handler (`/api/webhooks/razorpay`) |
| **Email** | Nodemailer (`^9.0.5`) with DB-backed or `.env` SMTP configuration |
| **Exports & Ingestion** | SheetJS (`xlsx ^0.18.5`) for Excel import/export, `jspdf ^4.2.1` + `jspdf-autotable ^5.0.8` for PDFs |
| **Infrastructure** | Docker Compose (`nginx`, `app`, `postgres`, `redis`), non-root `nextjs:nodejs` runner (`Dockerfile.app`) |

### Security Highlights
- **Password Hashing**: Node `crypto.scryptSync` with 16-byte random hex salts and constant-time comparison (`crypto.timingSafeEqual`) in `app/lib/auth.ts`.
- **Role-Isolated JWTs**: Separate HMAC-SHA256 signing secrets (`JWT_SECRET`, `ADMIN_SECRET`, `OFFLINE_SECRET`, `FAIRS_SECRET`) stored in HTTP-only cookies; `app/lib/env-guard.ts` rejects missing secrets in `NODE_ENV=production`.
- **Security Headers**: Configured in `next.config.ts` (`Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`).
- **Rate Limiting**: Multi-tier protection via Nginx (`30 req/s` general, `15 req/s` API) and Redis/in-memory sliding-window throttling on login & duplicate checks.

---

## 🔌 API Endpoints

| Domain | Method & Endpoint | Purpose |
| :--- | :--- | :--- |
| **Health** | `GET /api/health` | Container & Nginx health check |
| **Auth** | `POST /api/auth/login` | Student, Admin, and Fairs Desk (`rushmania@faces`) login |
| | `POST /api/auth/register` | Student account creation & welcome email dispatch |
| | `GET /api/auth/check-duplicate` | Live roll number & email uniqueness validation |
| **Events & Payments** | `GET /api/events` | Fetch all visible events with live solo/team slot counts |
| | `POST /api/events/register` | Solo/Team registration, team creation/joining, unregistration |
| | `POST /api/events/create-razorpay-order` | Create server-verified Razorpay order |
| | `POST /api/events/verify-payment` | Verify Razorpay HMAC signature & issue confirmation |
| | `POST /api/webhooks/razorpay` | Idempotent Razorpay `payment.captured` / `order.paid` webhook |
| | `GET /api/settings/payment` | Public payment & department-enforcement flags |
| **Students & Teams** | `GET /api/profile` | Fetch synced student profile & registration details |
| | `GET /api/students` | Autocomplete student search (with optional branch filter) |
| | `GET /api/teams/lookup` | Look up team capacity & details by 5-digit `teamCode` |
| | `POST /api/teams/edit` | Update team name, members, or substitutes |
| **Admin (`/api/admin/*`)** | `GET / POST / PUT / DELETE /api/admin/events` | Full event CRUD & lock management |
| | `POST /api/admin/events/import-excel` | Bulk Excel (`.xlsx`/`.csv`) event import |
| | `GET / PUT / DELETE /api/admin/users` | Manage student profiles |
| | `POST /api/admin/users/reset-password` | Admin password reset for student accounts |
| | `POST /api/admin/users/send-email` | Dispatch custom emails to students |
| | `GET / POST /api/admin/teams` | Inspect and manage registered teams |
| | `GET / POST /api/admin/announcements` | Manage festival announcements |
| | `GET / POST /api/admin/settings` | Manage Offline & Fairs desk passwords |
| | `GET / POST /api/admin/settings/payment` | Toggle online payment, pre-registration, & dept rules |
| | `GET / POST /api/admin/settings/email` (+ `/test`) | Configure & test SMTP credentials |
| | `GET /api/admin/logs` | View system & registration audit logs |
| | `POST /api/admin/backup/sync-cloud` | Trigger immediate PostgreSQL → Supabase sync |
| | `POST /api/admin/reset-db` | Administrative database reset |
| **Offline Desk** | `GET /api/offline/stats` | Counter financial audit & per-event breakdown |
| | `GET /api/offline/student` | Lookup student by Roll No, Name, or Phone |
| | `POST /api/offline/mark-paid` | Mark registration as paid in cash |
| | `POST /api/offline/razorpay/create-order` & `/verify` | Assisted Razorpay checkout at the offline desk |
| **Fairs Desk** | `GET /api/fairs/stats` | Live Rush Mania plays, cash, points & participant counts |
| | `GET /api/fairs/student` | Lookup participant & sub-game points |
| | `POST /api/fairs/mark-paid` | Issue ₹30 Rush Mania play passes |
| | `POST /api/fairs/assign-points` | Record scores for the 6 Rush Mania sub-games |
| | `GET /api/fairs/leaderboard` | Ranked Rush Mania leaderboard |

---

## 📁 Project Structure

```text
faces-2026/
├── app/
│   ├── api/                    # Next.js Route Handlers (auth, events, admin, offline, fairs, webhooks)
│   ├── auth/                   # Unified Student & Staff Login / Registration portal
│   ├── components/             # Shared UI (SplashScreen, RegisterModal, GuideModal, SoccerLoader, etc.)
│   ├── fairs/                  # Rush Mania Gaming Desk & Live Leaderboard (/fairs)
│   ├── guide/                  # Student Registration Manual (/guide)
│   ├── lib/                    # Auth (scrypt + JWT), PG pool, Redis, rate limiter, email, DB domain modules
│   ├── oauthcouncil/           # Admin Command Center (/oauthcouncil) + Excel/PDF/CSV exporters
│   ├── offline/                # Offline Cash Collection POS Desk (/offline)
│   ├── profile/                # Student Digital Pass, receipts & team management (/profile)
│   ├── globals.css             # Tailwind v4 theme tokens & custom animations
│   ├── layout.tsx              # Root layout, Google Fonts & NetworkLossModal
│   └── page.tsx                # Main Events Timeline feed (/)
├── docs/images/                # Exact UI screenshots used in this README
├── nginx/conf.d/default.conf   # Nginx reverse proxy, gzip & rate-limiting rules
├── public/                     # Static assets & splash-video.mp4
├── scripts/                    # Event CSV/Excel importers, SQL generator, cloud backup cron & DB reset
├── supabase/                   # Idempotent schema.sql & incremental SQL migrations (000–004)
├── Copy of ETAMAX_EVENTS_FINAL_LIST - Event Master.csv   # Verified 49-event master sheet
├── docker-compose.yml          # Multi-container stack (nginx, app, postgres, redis)
├── Dockerfile.app              # Multi-stage non-root Node 22 production build
├── deploy.sh                   # Automated VPS deployment & migration script
└── PRE_PRODUCTION_CHECKLIST.md # Security, TLS, firewall & DR verification checklist
```

---

## 🛠 Getting Started

### Prerequisites
- **Node.js 22+** and **npm**
- **PostgreSQL 16** and **Redis 7** (or **Docker & Docker Compose v2**)
- **Python 3** (optional, for `scripts/generate_sql.py`)

### 1. Local Development

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd faces-2026

# 2. Install dependencies
npm install

# 3. Configure environment variables in .env.local
#    (See the Environment Variables table below)

# 4. Run the development server (Turbopack on 0.0.0.0:3000)
npm run dev
```

Open `http://localhost:3000` in your browser.

### 2. Environment Variables

Configure these in `.env` (for Docker) or `.env.local` (for local Next.js dev):

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `JWT_SECRET`, `ADMIN_SECRET`, `OFFLINE_SECRET`, `FAIRS_SECRET` | **Yes (Prod)** | Dedicated HMAC-SHA256 signing secrets enforced by `env-guard.ts` |
| `DATABASE_URL` | **Yes** | PostgreSQL connection string (`postgresql://postgres:...@postgres:5432/postgres`) |
| `POSTGRES_PASSWORD` | **Yes (Docker)** | Password for the `postgres:16-alpine` container |
| `REDIS_URL` / `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` | Recommended | Caching & distributed rate limiting |
| `ADMIN_EMAIL`, `ADMIN_DISPLAY_NAME`, `ADMIN_PASSWORD` / `ADMIN_PASSWORD_HASH` | **Yes** | Seeded Festival Admin credentials |
| `OFFLINE_DESK_PASSWORD`, `FAIRS_DESK_PASSWORD` | Optional | Initial desk passwords (overridable in Admin Settings) |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SYNC_MODE` | Optional | Cloud fallback & off-peak backup synchronization |
| `RAZORPAY_KEY_ID`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Optional | Online Razorpay payment gateway & webhook verification |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Optional | Transactional welcome & registration emails via Nodemailer |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical public URL for sitemap & redirects |

### 3. Production Deployment (Docker + VPS)

The repository includes a turnkey deployment script (`deploy.sh`) and production `docker-compose.yml` running **Nginx**, **Next.js (`standalone`)**, **PostgreSQL 16**, and **Redis 7**:

```bash
# Run on your VPS after configuring .env
bash deploy.sh
```

`deploy.sh` automatically pulls the latest branch, validates `.env`, builds the Docker images, waits for PostgreSQL health, applies `supabase/schema.sql` and `supabase/migrations/*.sql`, ingests the Event Master CSV via `scripts/generate_sql.py`, seeds the Admin account with a `scrypt` password hash, and starts all services.

Before going live, review [PRE_PRODUCTION_CHECKLIST.md](PRE_PRODUCTION_CHECKLIST.md) for TLS/Certbot, UFW firewall, resource limits, and off-site `pg_dump` backup steps.

### 4. Useful Utility Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| **Import Events (Excel)** | `npx tsx scripts/import-events-excel.ts` | Imports events from `ETAMAX_EVENTS_FINAL_LIST.xlsx` |
| **Generate Master SQL** | `python3 scripts/generate_sql.py` | Generates SQL seed statements from the verified event CSV |
| **Generate Admin Hash** | `npx tsx scripts/gen-admin-hash.ts` | Generates a salted `scrypt` hash for `ADMIN_PASSWORD_HASH` |
| **Cloud Backup Sync** | `npx tsx scripts/cloud-backup-cron.ts` | Syncs PostgreSQL tables (`profiles`, `events`, `teams`, `announcements`) to Supabase |
| **Reset Database** | `npx tsx scripts/reset-db.ts` | Resets database state for clean staging/testing |

---

<div align="center">
  <sub>Built for <strong>FACES 2026 — Invictus</strong> · Rise Beyond Limits</sub>
</div>
