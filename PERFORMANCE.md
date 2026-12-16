# TokenWise Performance & Accessibility Report

## 1. Performance Optimizations Implemented
- **Route-Based Code Splitting (`src/App.tsx`)**: Converted `LandingPage`, `AnalyzePage`, `ResultsPage`, and `ReportPage` to `React.lazy()` with `Suspense` fallback.
- **Bundle Size Reduction**:
  - **Before**: Single JS bundle `764.78 kB` (`221.60 kB` gzip).
  - **After**: Main entry chunk `271.43 kB` (`86.62 kB` gzip) — a **64.5% reduction** in initial JS payload. Recharts is isolated into `ReportSummary-p6wrI5Gh.js` (`429.95 kB` / `122.20 kB` gzip) and loaded only on `/results` and `/report/:id`.
- **Lint & Render Purity**: Removed impure `new Date().getFullYear()` call during render in `src/components/Footer.tsx` (0 `oxlint` warnings/errors).

## 2. Accessibility Improvements
- Added a keyboard-accessible **Skip to main content** link in `src/App.tsx` targeting `#main-content`.
- Added `role="alert"` and `aria-live="polite"` to form validation banners in `src/pages/AnalyzePage.tsx`.
- Verified semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), accessible button labels, `aria-expanded` on mobile menu & FAQ accordions, and horizontal scroll wrappers on comparison tables for 375px mobile viewports.

## 3. Lighthouse Testing
- **Status**: Lighthouse CLI was **not** executed in this sandboxed environment; no scores are claimed without a real run.
- **How to run locally**:
  ```bash
  npm run build
  npm run preview
  npx lighthouse http://localhost:4173 --preset=perf --view
  ```

## 4. Remaining Performance Issues
- `ReportSummary` chunk (`429.95 kB`) includes Recharts; if further reduction is needed, `SavingsChart` can be lazy-loaded independently.
