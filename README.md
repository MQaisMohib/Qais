# قیس (Qais) — Urdu Poetry Platform & Book Marketplace

**Live Site:** [https://qais-two.vercel.app/](https://qais-two.vercel.app/)

**Qais (قیس)** is an Urdu-first (`RTL`, `dir="rtl"`, `lang="ur"`) poetry platform and independent book marketplace with an optional English toggle, Light/Night reading modes, three user roles (**Reader**, **Poet**, **Admin**), and manual Pakistani payment support (Cash on Delivery, JazzCash, Easypaisa, and Bank Transfer).

---

## Tech Stack
- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 + shadcn/ui + Google Fonts (`Noto Nastaliq Urdu` & `Noto Naskh Arabic`)
- **Database, Auth & Storage:** Supabase (Postgres, Auth, Row-Level Security, private Storage buckets)
- **Email:** Resend REST API (`RESEND_API_KEY` optional)
- **Testing:** Vitest + Playwright + `@axe-core/playwright` + Lighthouse
- **Hosting:** Vercel

---

## Key Features
- **Readers:** Browse poetry by category (`غزل`, `نظم`, `رباعی`, `شعر`), like, save, share, adjust reading font size (`A-`/`A+`), toggle Light/Night mode and Urdu/English, subscribe to the newsletter, browse and buy books, upload manual payment proofs, and track orders at `/orders`.
- **Poets:** Register as a poet, write with a live Nastaliq preview and drafts (`/dashboard/write`), submit poems for admin review, list books for sale with a transparent `10%` platform commission breakdown (`/dashboard/sell`), view server-calculated earnings, and request withdrawals (`/dashboard`).
- **Admin:** Approve or reject submitted poems and books, manage featured homepage books, update order statuses (`pending → payment_review → confirmed → shipped → delivered / cancelled`), process poet payouts, manage user roles, configure commission `%`, and inspect the audit log (`/admin`).

---

## Project Structure
```text
app/
├── page.tsx                  # Home (Urdu + EN toggle, featured books, daily & latest poetry)
├── read/[slug]/page.tsx      # Poem reader (font controls, night mode, like, save, share, comments)
├── market/                   # Book marketplace & book detail pages
├── cart/ & checkout/         # Shopping bag, COD / manual payment proof upload & confirmation
├── orders/                   # Account order history & guest order tracking (order # + email)
├── poets/ & poet/[username]/ # Poets directory & individual poet profiles
├── dashboard/                # Poet desk, poetry editor (/write), sell a book (/sell)
├── admin/                    # Admin review queue, orders, payouts, users, commission & audit log
├── login/, signup/, reset-password/, terms/, privacy/, contact/
└── api/                      # Server-validated Route Handlers (Zod, rate limiting, RBAC)
components/                   # Shared UI, Header/Footer, PoetryCard, BookCover, BookCard
lib/
├── supabase/                 # Browser, server, admin clients & requireAdmin guard
├── validators/               # Zod schemas & text sanitization
├── security/                 # Sliding-window rate limiter
└── utils/                    # PKR formatting (Rs. 1,200), Urdu numerals & commission math
supabase/migrations/          # SQL schema, RLS policies, grants & private storage buckets
tests/                        # Vitest API/RLS tests & Playwright E2E + axe-core accessibility tests
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.local.example` to `.env.local` and fill in your Supabase keys:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_OR_PUBLISHABLE_KEY
   SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
   RESEND_API_KEY=re_YOUR_RESEND_API_KEY # optional
   ```

3. **Run database migrations in Supabase SQL Editor** (in order):
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_grants.sql`
   - `supabase/migrations/003_service_role_grants.sql`

4. **Start the development server:**
   ```bash
   npm run dev
   ```

---

## Scripts & Testing
- `npm run dev` — Start local development server
- `npm run build` — Production build & TypeScript check
- `npm run lint` — ESLint check
- `npm test` — Run unit tests (`tests/qais.test.mjs`)
- `npx vitest run tests/api/qa.test.ts` — Run API, security, and Supabase RLS tests
- `npx playwright test` — Run E2E, RTL, responsive, and `axe-core` accessibility tests
