# Master Test Plan — Qais (قیس)

## 1. Scope
Full SQA audit of **Qais (قیس)** — an Urdu RTL poetry platform and book marketplace built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase — tested on both:
- **Local Production Build**: `http://localhost:3000` (`npm run build && npm start`)
- **Live Vercel Deployment**: `https://qais-two.vercel.app/`

Covers Known Defects **D1–D10**, Static Analysis, Smoke/Link Crawl, Functional Testing, RBAC & RLS Isolation, Security, Database/API Integrity, Figma Compliance (`1440px` & `390px`), Urdu/RTL Typography, WCAG 2.2 AA Accessibility, Cross-Browser/Responsive, Lighthouse Performance/SEO, Edge Cases, and End-to-End Journeys **J1–J6**.

## 2. Risks & Mitigations
| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| Destructive tests on live Supabase project | High | Use isolated `@qais.test` accounts and labeled test rows; clean up after QA. |
| In-memory rate limiter resets on serverless cold starts | Medium | Verify rate limiting locally and document in `QA_SIGN_OFF.md`. |
| Nastaliq letter clipping / RTL overflow on mobile | Medium | Verify `220%` line-height and `320px–1920px` viewports across browsers. |
| Supabase free-tier project pause on inactivity | Low | Documented in release checklist. |

## 3. Test Environments & Tools
- **Tools**: Playwright (Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari), Vitest, `@axe-core/playwright`, Lighthouse CLI, `npm audit`, ESLint, `tsc --noEmit`.
- **Canonical Live URL**: `https://qais-two.vercel.app/`
- **Default Commission**: `10%`
- **Payment Methods**: COD, JazzCash, Easypaisa, Bank Transfer (fake TIDs + dummy JPG/PNG proof images).

## 4. Roles & Test Accounts
- `reader1@qais.test` / `QaisTest123!` (`reader`)
- `reader2@qais.test` / `QaisTest123!` (`reader` — isolation checks)
- `poet1@qais.test` / `QaisTest123!` (`poet`)
- `poet2@qais.test` / `QaisTest123!` (`poet` — isolation checks)
- `admin@qais.test` / `QaisTest123!` (`admin`)

## 5. Entry & Exit Criteria
- **Entry**: `.env.test` configured, test accounts seeded, QA tools installed.
- **Exit (`GO / NO-GO`)**: Zero Critical/High open bugs, all Medium fixed or accepted, J1–J6 passing across browsers, 0 serious/critical axe violations, Lighthouse 90+ on key pages.

## 6. Traceability Matrix
| Feature / Area | Test Case IDs |
| :--- | :--- |
| Known Defects (D1–D10) | `TC-DEF-01` .. `TC-DEF-10` |
| Static Analysis & Secrets | `TC-STAT-01` .. `TC-STAT-05` |
| Smoke & Link Crawl | `TC-SMK-01` .. `TC-SMK-10` |
| Home, Carousel, Newsletter, Search | `TC-HOME-01` .. `TC-HOME-08` |
| Poetry Read, Like, Save, Share | `TC-POEM-01` .. `TC-POEM-08` |
| Market, Filters, Book Detail, Cart | `TC-MKT-01` .. `TC-MKT-10` |
| Checkout & Orders | `TC-CHK-01` .. `TC-CHK-10` |
| Poet Dashboard, Editor, Sell, Payouts | `TC-POET-01` .. `TC-POET-09` |
| Admin Approvals, Commission, Audit | `TC-ADM-01` .. `TC-ADM-08` |
| RBAC, RLS & IDOR | `TC-RBAC-01` .. `TC-RBAC-10` |
| Security (XSS, Tampering, Uploads, Headers) | `TC-SEC-01` .. `TC-SEC-10` |
| Urdu RTL, Figma Visuals, A11y, Responsive | `TC-UX-01` .. `TC-UX-12` |
| Performance, SEO & Edge Cases | `TC-PERF-01` .. `TC-EDGE-08` |
| E2E Journeys (J1–J6) | `TC-J1` .. `TC-J6` |
