# ANYWHERE

> Live & work remotely for 30/60/90 days with minimal legal risk.

ANYWHERE helps digital nomads decide where they can live and work remotely, showing estimated monthly costs, legal risk ratings (GREEN/AMBER/RED), and action checklists. Monetized via Stripe: free tier shows limited results; Pro unlocks full access.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Monorepo | pnpm workspaces |
| Frontend | Next.js 14 (App Router) + TypeScript + TailwindCSS + shadcn/ui |
| Backend | Next.js API Routes |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth v4 (Email magic link + GitHub OAuth) |
| Payments | Stripe Checkout + Webhooks |
| PDF | PDFKit (server-side) |
| Tests | Vitest |
| Deploy | Docker Compose |

---

## Project Structure

```
anywhere/
├── docker-compose.yml          # PostgreSQL + App containers
├── .env.example                # Environment variable template
├── pnpm-workspace.yaml
└── apps/
    └── web/                    # Next.js application
        ├── prisma/
        │   ├── schema.prisma   # Database schema
        │   └── seed.ts         # Seed data (7 destinations)
        └── src/
            ├── app/            # Next.js App Router pages + API routes
            │   ├── page.tsx                    # Landing page
            │   ├── start/page.tsx              # Profile wizard
            │   ├── results/page.tsx            # Scored destinations
            │   ├── destinations/[code]/        # Destination detail
            │   ├── compare/page.tsx            # Side-by-side compare
            │   ├── plans/page.tsx              # Saved plans (Pro)
            │   ├── account/page.tsx            # Account + billing
            │   └── api/                        # API route handlers
            ├── components/     # React components
            ├── lib/            # Core logic
            │   ├── scoring.ts  # Viability scoring engine
            │   ├── auth.ts     # NextAuth config
            │   ├── stripe.ts   # Stripe helpers
            │   ├── pdf.ts      # PDF generation
            │   └── prisma.ts   # Prisma client singleton
            └── types/          # TypeScript types
```

---

## Prerequisites

- **Node.js** 20+
- **pnpm** 8+ (`npm install -g pnpm`)
- **Docker** + **Docker Compose** (for local database)
- **Stripe CLI** (optional, for webhook testing)

---

## Quick Start

### 1. Clone & Install

```bash
git clone <repo-url>
cd anywhere
pnpm install
```

### 2. Configure Environment

```bash
cp apps/web/.env.example apps/web/.env
```

Edit `apps/web/.env` and fill in:

```env
# Required
DATABASE_URL="postgresql://anywhere:anywhere@localhost:5432/anywhere_db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with: openssl rand -base64 32"

# Email (for magic link auth) - use Resend, SendGrid, or SMTP
EMAIL_SERVER_HOST="smtp.resend.com"
EMAIL_SERVER_PORT="465"
EMAIL_SERVER_USER="resend"
EMAIL_SERVER_PASSWORD="re_your_api_key"
EMAIL_FROM="noreply@yourdomain.com"

# GitHub OAuth (alternative auth)
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PRO_PRICE_ID="price_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

### 3. Start the Database

```bash
docker compose up db -d
```

This starts PostgreSQL on `localhost:5432`.

### 4. Run Migrations

```bash
cd apps/web
pnpm db:migrate
```

### 5. Seed the Database

```bash
pnpm db:seed
```

This inserts 7 destinations (Portugal, Spain, Italy, Mexico, Thailand, Vietnam, Colombia) with:
- Realistic cost models (EUR)
- Legal rules for ES, FR, DE, GB residents
- 15+ checklist items per destination (BEFORE/ARRIVAL/AVOID phases)

### 6. Start Development Server

```bash
# From repo root:
pnpm dev

# Or from apps/web:
cd apps/web && pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Running Tests

```bash
cd apps/web
pnpm test
```

Tests cover the scoring engine with 15+ test cases:
- `getAffordability()` — income band vs cost heuristics
- `calculateMonthlyCost()` — cost model summation
- `getLegalStatus()` — legal rule evaluation
- `scoreDestination()` — full scoring pipeline
- `sortScoredDestinations()` — result ordering

---

## Stripe Setup

### Create a Product & Price

```bash
stripe products create --name="ANYWHERE Pro"
stripe prices create \
  --product=prod_xxx \
  --unit-amount=900 \
  --currency=eur \
  --recurring[interval]=month
```

Copy the `price_xxx` ID to `STRIPE_PRO_PRICE_ID`.

### Test Webhooks Locally

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`.

### Test Card

Use `4242 4242 4242 4242` with any future expiry and CVC.

---

## Docker (Full Stack)

Run both the app and database in Docker:

```bash
# Build and start everything
docker compose up --build

# Run migrations inside container
docker compose exec app pnpm db:migrate:prod

# Seed data
docker compose exec app pnpm db:seed
```

App available at [http://localhost:3000](http://localhost:3000)

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/profile` | Create/update user profile |
| `GET` | `/api/results?profileId=` | Get scored destinations |
| `GET` | `/api/destination/[code]?profileId=` | Get destination detail + checklist |
| `POST` | `/api/compare` | Compare 2-3 destinations |
| `POST` | `/api/checkout` | Create Stripe checkout session |
| `POST` | `/api/webhooks/stripe` | Stripe webhook handler |
| `GET` | `/api/me` | Get current user info |
| `GET` | `/api/pdf/[code]?profileId=` | Download checklist PDF (Pro) |
| `GET` | `/api/plans` | Get saved plans (Pro) |
| `POST` | `/api/plans` | Save a plan (Pro) |
| `DELETE` | `/api/plans?id=` | Delete a plan (Pro) |

---

## User Flows

### Guest Flow
1. `/` → Landing page
2. `/start` → Fill profile (country, work type, income, duration)
3. `/results?profileId=xxx` → See top 3 destinations (GREEN/AMBER/RED)
4. `/destinations/[code]` → View detail (limited checklist)
5. Prompted to upgrade for full access

### Pro Flow
1. Sign in via `/account` (email magic link or GitHub)
2. Upgrade via Stripe Checkout
3. Full results list (all 7 destinations)
4. Compare up to 3 destinations
5. Full checklists + PDF export
6. Save plans to account

---

## Scoring Logic

### Viability Status
- `GREEN` — Work permitted, duration OK, affordable
- `AMBER` — Conditional work, or elevated risk factors
- `RED` — Work not permitted, or duration exceeds limit

### Affordability Thresholds
| Income Band | GREEN | AMBER | RED |
|-------------|-------|-------|-----|
| < €2,000/mo | ≤ €1,200 | ≤ €1,700 | > €1,700 |
| €2,000–€3,500 | ≤ €2,000 | ≤ €2,600 | > €2,600 |
| €3,500–€6,000 | ≤ €3,200 | ≤ €4,200 | > €4,200 |
| > €6,000 | ≤ €6,000 | > €6,000 | — |

---

## Seeded Destinations

| Country | Region | Base Risk | Est. Cost/mo |
|---------|--------|-----------|--------------|
| 🇵🇹 Portugal | Europe | LOW | ~€1,730 |
| 🇪🇸 Spain | Europe | LOW | ~€1,945 |
| 🇮🇹 Italy | Europe | MEDIUM | ~€2,080 |
| 🇲🇽 Mexico | Latin America | MEDIUM | ~€1,370 |
| 🇹🇭 Thailand | Southeast Asia | LOW | ~€1,140 |
| 🇻🇳 Vietnam | Southeast Asia | MEDIUM | ~€910 |
| 🇨🇴 Colombia | Latin America | MEDIUM | ~€1,090 |

> ⚠️ All data is placeholder. Verify with official sources before making decisions.

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `NEXTAUTH_URL` | ✅ | App URL (e.g. http://localhost:3000) |
| `NEXTAUTH_SECRET` | ✅ | Random secret for NextAuth |
| `EMAIL_SERVER_*` | For email auth | SMTP credentials |
| `EMAIL_FROM` | For email auth | Sender address |
| `GITHUB_CLIENT_ID` | For GitHub auth | GitHub OAuth app ID |
| `GITHUB_CLIENT_SECRET` | For GitHub auth | GitHub OAuth app secret |
| `STRIPE_SECRET_KEY` | For payments | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | For payments | Stripe webhook signing secret |
| `STRIPE_PRO_PRICE_ID` | For payments | Stripe price ID for Pro plan |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | For payments | Stripe publishable key |

---

## Legal Disclaimer

All destination data, legal rules, and cost estimates in ANYWHERE are **placeholder data for demonstration purposes only**. Always verify visa requirements, tax obligations, and legal status with official government sources and qualified legal/tax professionals before making any decisions.
