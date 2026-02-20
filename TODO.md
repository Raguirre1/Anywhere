# ANYWHERE — Build TODO

## Status: ✅ COMPLETE — All systems operational

---

## ✅ Phase 1: Project Scaffold
- [x] Monorepo root (`package.json`, `pnpm-workspace.yaml`)
- [x] `apps/web` Next.js 14 App Router project
- [x] TypeScript strict config (`tsconfig.json`)
- [x] TailwindCSS + shadcn/ui setup
- [x] ESLint + Prettier config
- [x] Vitest config
- [x] Docker Compose (db + app)
- [x] Dockerfile for production
- [x] `.env.example` with all required vars

## ✅ Phase 2: Database
- [x] Prisma schema — all 7 models:
  - User, Account, Session, VerificationToken (NextAuth)
  - Profile, Destination, LegalRule, CostModel, ChecklistItem, Plan
- [x] All indexes defined (destinationId, residenceCountryCode, userId)
- [x] Migration applied: `20260220214411_init`
- [x] Seed script: 7 destinations (PT, ES, IT, MX, TH, VN, CO)
  - Each with: CostModel, 15 ChecklistItems (5 BEFORE/ARRIVAL/AVOID), 4 LegalRules (ES/FR/DE/GB)
- [x] PostgreSQL 16 running on port 5433
- [x] Database: `anywhere_db`, user: `anywhere`

## ✅ Phase 3: Core Libraries
- [x] `lib/prisma.ts` — singleton Prisma client
- [x] `lib/scoring.ts` — full viability scoring engine:
  - `getAffordability()` — income band vs cost heuristics
  - `calculateMonthlyCost()` — sum cost categories
  - `getLegalStatus()` — work allowed + duration + risk logic
  - `scoreDestination()` — full scored destination object
  - `sortScoredDestinations()` — GREEN > AMBER > RED
  - `filterScoredDestinations()` — region/tag/status filters
- [x] `lib/auth.ts` — NextAuth with GitHub + Email providers, Prisma adapter
- [x] `lib/stripe.ts` — Stripe client + checkout session + webhook helpers
- [x] `lib/pdf.ts` — PDFKit server-side PDF generation
- [x] `lib/utils.ts` — cn, formatCurrency, status helpers

## ✅ Phase 4: API Routes
- [x] `POST /api/profile` — validate (Zod) + store in DB/session
- [x] `GET /api/results?profileId=` — scored list (3 for guest, all for Pro)
- [x] `GET /api/destination/[code]?profileId=` — detail + masked checklist
- [x] `POST /api/compare` — compare 2 (guest) or 3 (Pro) destinations
- [x] `POST /api/checkout` — Stripe Checkout session creation
- [x] `POST /api/webhooks/stripe` — webhook handler (signature verified)
- [x] `GET /api/me` — current user + isPro status
- [x] `GET /api/pdf/[code]` — server-side PDF generation + download
- [x] `GET/POST /api/plans` — save/list plans (Pro only)
- [x] `GET/POST /api/auth/[...nextauth]` — NextAuth handlers

## ✅ Phase 5: UI Components
- [x] `components/ui/button.tsx` — CVA variants (default/outline/ghost/pro)
- [x] `components/ui/badge.tsx` — status badges
- [x] `components/ui/card.tsx` — card primitives
- [x] `components/ui/skeleton.tsx` — loading skeletons
- [x] `components/Providers.tsx` — SessionProvider + Toaster
- [x] `components/Navbar.tsx` — responsive nav with auth state
- [x] `components/DestinationCard.tsx` — status badge + cost + tags
- [x] `components/ChecklistView.tsx` — phase tabs + blur gate for guests

## ✅ Phase 6: Pages
- [x] `/` — Landing page with hero CTA
- [x] `/start` — Profile wizard (residence, work type, income, duration)
- [x] `/results` — Destination cards + filter/sort + guest upgrade prompt
- [x] `/destinations/[code]` — Detail: legal + cost breakdown + checklist
- [x] `/compare` — Side-by-side comparison table
- [x] `/plans` — Saved plans (Pro only, redirect if not Pro)
- [x] `/account` — Account info + billing status + upgrade CTA

## ✅ Phase 7: Auth & Payments
- [x] NextAuth v4 with GitHub OAuth + Email magic link
- [x] Prisma adapter for session persistence
- [x] Stripe Checkout (ANYWHERE_PRO_MONTHLY)
- [x] Stripe webhook: sets `isPro=true` + `proExpiresAt`
- [x] Webhook signature verification (security)
- [x] Pro gating on `/plans` page

## ✅ Phase 8: Tests
- [x] 26/26 unit tests passing (Vitest)
  - getAffordability: 11 tests
  - calculateMonthlyCost: 2 tests
  - getLegalStatus: 6 tests
  - scoreDestination: 6 tests
  - sortScoredDestinations: 1 test

## ✅ Phase 9: API Verification (live)
- [x] `POST /api/profile` → returns profileId ✅
- [x] `GET /api/results?profileId=` → 3 results for guest, total=7 ✅
- [x] `GET /api/destination/PT?profileId=` → full detail, checklist masked (9/15) ✅
- [x] `POST /api/compare` → PT (GREEN €1730) vs TH (AMBER €1140) ✅

## ✅ Phase 10: Documentation
- [x] `README.md` — full setup, migrate, seed, run, test, docker steps
- [x] `.env.example` — all required environment variables documented

---

## Live Environment
- **Dev server:** http://localhost:3000
- **Database:** PostgreSQL 16 @ 127.0.0.1:5433/anywhere_db
- **Tests:** 26/26 ✅

## To Configure for Production
1. Set real `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRO_PRICE_ID`
2. Set real `NEXTAUTH_SECRET` (generate with `openssl rand -base64 32`)
3. Set `GITHUB_CLIENT_ID` + `GITHUB_CLIENT_SECRET` (or email SMTP vars)
4. Update `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` to production domain
5. Run `pnpm db:migrate:prod` for production migrations
