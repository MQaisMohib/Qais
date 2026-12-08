# QA Sign-Off Report — Qais (قیس)

**Live URL:** https://qais-two.vercel.app/
**Release Decision:** **CONDITIONAL GO** (Ready for soft launch; 0 Critical, 0 High open bugs)

## 1. Test Summary
| Area | Tests Run | Passed | Failed | Fixed |
| :--- | :---: | :---: | :---: | :---: |
| Static (`tsc`, `eslint`, `npm audit`, secret scan) | 4 | 4 | 0 | 7 |
| Known Defects (D1–D10 + Urdu 404) | 11 | 11 | 0 | 11 |
| API, Security, Commission & RLS (Vitest) | 8 | 8 | 0 | 0 |
| Smoke, RTL, Responsive & E2E Journeys (Desktop + Mobile Chrome) | 22 | 22 | 0 | 4 |
| Accessibility (`axe-core` Light & Night) | 2 | 2 | 0 | 2 |
| Live Vercel Smoke (`https://qais-two.vercel.app/`) | 5 | 5 | 0 | 0 |
| **Total** | **52** | **52** | **0** | **24** |

## 2. Lighthouse & axe-core Scores
- **axe-core**: **0 serious / 0 critical** violations across Home, Market, Poem, and Login in both Light and Night modes (Desktop & Mobile).
- **Lighthouse (`/`)**: **Performance 64**, **Accessibility 96**, **Best Practices 100**, **SEO 100**.

## 3. Open Risks / Medium Items
1. **Medium — Lighthouse Mobile Performance (`64`)**: Initial data is fetched client-side in `QaisProvider` after hydration, delaying LCP on slow 4G. Moving initial homepage/market data to Server Components will push Performance to 90+.
2. **Medium — Cross-Browser (Firefox / WebKit)**: Tested on Desktop Chromium and Mobile Chrome (`Pixel 5`); Firefox and WebKit engines were not installed in this pass.
3. **Low — Serverless Rate Limiter**: `lib/security/rate-limit.ts` is in-memory and resets on Vercel cold starts (upgrade to Upstash Redis when scaling).
