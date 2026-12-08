# QA Progress — Qais (قیس)

- [x] Phase 0: `TEST_PLAN.md`, `BUG_REPORT.md`, `.env.test`, 5 `@qais.test` accounts seeded
- [x] Static: `tsc --noEmit` (0 errors), `npm run lint` (0 errors), `npm audit` (0 high/critical), secret scan (clean)
- [x] Known Defects D1–D10 fixed & `npm run build` passed
- [ ] Run Vitest API/Security/RLS suite (`tests/api/qa.test.ts`)
- [ ] Run Playwright E2E, Smoke, RBAC, RTL, Responsive & axe-core suite (`tests/e2e/qa-full.spec.ts`)
- [ ] Run Lighthouse CLI on Home, Market, Book, Poem, Login
- [ ] Push fixes, re-test live `https://qais-two.vercel.app/`, write `QA_SIGN_OFF.md`
