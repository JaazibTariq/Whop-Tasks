# Whop Tasks

A Whop-style task marketplace for standard tasks, creative bounties, and AI-assisted review queues.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

The app renders with a local demo fallback if Supabase env vars are missing. For the Supabase-backed path, create a Supabase project, run `supabase/schema.sql`, then run `supabase/seed.sql`.

## Required env vars

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DEMO_MODE=true
```

No Stripe or LLM keys are needed for v1. Payments are simulated through the ledger, and AI review is a deterministic fake review helper.
