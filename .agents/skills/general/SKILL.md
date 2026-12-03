---
name: general
description: >-
  General software engineering, frontend architecture, UI/UX standards, state management, i18n, TypeScript refactoring, and verification workflow guide for All India Tenders Frontend (all-india-tenders-fe). Use when working on frontend tasks, debugging UI/API integration, planning refactors, adhering to single-source-of-truth principles, and verifying builds before delivery.
---

# All India Tenders Frontend — Engineering & System Workflow Skill

This skill provides an authoritative operational guide for designing, debugging, refactoring, verifying, and deploying the **All India Tenders Frontend (`all-india-tenders-fe`)** React + Vite + TypeScript application.

---

## 1. Golden Rules & Core Directives (Mandatory)

### 1.1 Strict Commit & Push Policy
- **Never commit or push code unless explicitly instructed by the user.**
  - Do NOT create git commits on routine edits or intermediate refactor steps.
  - Do NOT push to remote repositories (`origin main` or `origin netlify`) without direct permission.
- **Provide Exact Shell Commands**:
  - Whenever the user asks to commit, push, merge, or deploy, execute the action and output the exact git shell commands used so the user has complete visibility into version control operations.

### 1.2 Single Source of Truth (SSOT) & Zero Fallback Constants
- **Zero Arbitrary Fallback Literals**:
  - Never introduce artificial fallback constants (e.g. `|| 150000000`, `|| 68%`, `|| 112261`). If an attribute is missing or loading, use `0`, `null`, `undefined`, or a dynamic loading/fallback state.
  - **Nullish Coalescing (`??`) Over Logical OR (`||`)**: Always prefer `??` for numbers, booleans, and strings so that valid falsy values (`0`, `false`, `""`) are preserved and not masked by default values.
- **Backend API & Static Fallback Separation**:
  - Dynamic entities come from the `all-india-tenders-be` FastAPI backend (`VITE_API_URL` or Vite `/api` proxy).
  - Static catalogs in `public/data/` are strictly for offline/Netlify serverless fallback when the backend API is unreachable.

### 1.3 Immediate Dead Code & Legacy Purge
- **Clean Up After Refactoring**:
  - Immediately remove unused imports, dead variables, orphaned state/props, unreferenced helper functions, abandoned types, and commented-out dead code blocks.
  - Verify with TypeScript compiler (`npx tsc --noEmit`) to ensure zero unreferenced locals or parameters under strict mode.

### 1.4 Strict i18n Localization & Zero Hardcoded Strings
- **Centralized Translation Catalogs**:
  - All user-facing strings, tooltips, column titles, badge labels, error notifications, and programmatic prefixes must reside in translation files (`src/i18n/en.json`).
  - Access translations via the hook: `const { t } = useTranslation();` and render dynamically: `t('section.key', { ... })`.
- **Zero Embedded Literals**:
  - Do not hardcode English strings directly inside `.tsx` components or `.append(...)` helper text.
  - Replace hardcoded markers (like `[AI]` or `[RAG]`) with translation keys (e.g. `t('common.ai')`).
- **Standardized Date Formatting**:
  - Standardize all dates to `dd-mm-yyyy` format across the entire application (UI components, tooltips, tables).

### 1.5 Mandatory Centralization of Enums, Interfaces, Types, and Constants (Zero Local Declarations)
- **Zero Local Enums, Interfaces, Types, or Constants**:
  - **All Enums**: Must reside exclusively in `src/types/enums.ts`. Never define local `enum` or inline union string literals (e.g. `'USER_SYNC' | 'ALL_SYSTEM'`) inside components or views.
  - **All Interfaces & Types**: Must reside in central types directories (`src/types/components.ts`, `src/types/tender.ts`, `src/types/prediction.ts`, etc.). Component prop types, state models, and domain entities must never be declared as private local types in individual `.tsx` files.
  - **All Constants & Configuration Values**: Must reside in central constants directories (`src/constants/pagination.ts`, `src/constants/filters.ts`, `src/constants/sortOptions.ts`, etc.). Never declare local magic numbers or constants (e.g. `const PAGE_SIZE = 12;`, `const CONTRACTS_PER_PAGE = 10;`) inside component bodies or views.
  - **Consumer Re-Exports**: Components may re-export types from `src/types` (`export type { ... } from '../../types'`) for consumer convenience, but the authoritative declaration must strictly live in `src/types/`.
- **Deduplicated Common Utilities**:
  - Common rendering helpers (e.g., `renderBulletPoint`), string formatters, currency formatters, and date parsers must reside in `src/utils/` and be reused across components rather than reimplemented.

---

## 2. Architecture & UI Standards

### 2.1 System Architecture Overview

Layer | Technology | Location / Port | Description
 :--- | :--- | :--- | :---
**Frontend** | React 18, TypeScript, Vite, Tailwind CSS | `http://localhost:3000` | Multi-language (i18next), Clerk Auth, Lucide icons
**Backend API** | `all-india-tenders-be` (FastAPI) | `http://localhost:8000` | Proxied via `/api` in `vite.config.ts` or set `VITE_API_URL`
**Hosting** | Netlify Static CDN | Remote (`origin netlify`) | Production branch deployment triggered via push

### 2.2 UI & UX Standards
- **Full-Width Fluid Layout**:
  - Use clean, full-width responsive layouts (`w-full`) instead of narrow, constrained container boxes.
- **Overlapping Slide-Over Filter Drawer**:
  - Extensive multi-criteria filters (sources, categories, states, organisations, date ranges, value tiers) must open in a right-hand overlapping slide-over sidebar.
  - Keep the primary search input, quick toggles, and sort dropdown accessible in the top toolbar on the left.
  - Render an active filter chips bar with individual remove buttons and a "Clear All" action.
- **Dynamic Intersecting Filter Counts**:
  - Category, source, and organisation counts displayed next to filter options must dynamically reflect the active selections of other filters, maintaining mathematical consistency across the UI.
- **Mobile-First Responsiveness**:
  - Ensure status badges, days-left badges, dates, and action buttons wrap cleanly without overlapping text or breaking flex layouts on smaller screens.
- **Authentication Gating & Lock Badges**:
  - For protected or unauthenticated features, display a discrete lock icon with an informative tooltip instructing the user to log in rather than showing broken empty states or unhandled 401 alerts.
- **Modal Background Scroll Lock**:
  - Every modal dialog, fullscreen overlay, and slide-over drawer must lock page scrolling on `document.body` (`document.body.style.overflow = 'hidden'`) while open, and cleanly restore original body overflow on unmount/close.

---

## 3. Standard Development & Verification Workflow

### Phase 1: Investigation & Discovery
1. **Targeted Codebase Search**:
   - Grep or search across `src/` for symbol usages, API endpoints, or translation keys before modifying code.
2. **Trace Root Cause**:
   - Inspect network payloads for duplicate API requests on mount/refresh (e.g., check `useEffect` dependency arrays).
   - Never apply superficial patches to symptoms; fix the underlying data contract or state management.

### Phase 2: Design & Alignment
1. **Minimal Blast Radius**: Keep modifications focused and atomic.
2. **Contract Preservation**: Keep `src/types/` aligned with `all-india-tenders-be` API schemas.
3. **Clean Code**: Keep cognitive complexity low; extract shared helpers into `src/utils/`.

### Phase 3: Execution & Implementation
- Guard against undefined properties using safe optional chaining (`?.`) and nullish coalescing (`??`).
- Ensure `useEffect` hooks declare complete and correct dependency arrays.

### Phase 4: Verification & Quality Assurance
Always execute verification steps before declaring a task complete:

1. **TypeScript Typecheck**:
   ```bash
   npx tsc --noEmit
   ```
2. **Production Build**:
   ```bash
   npm run build
   ```
3. **Service Health Check**:
   - Verify frontend loads without console errors at `http://localhost:3000`.

---

## 4. Operational Runbook & Commands

### 4.1 Local Development
```bash
# Start Vite dev server (Port 3000)
./start.sh
# or
npm run dev
```

#### Port Conflict Resolution
```bash
lsof -t -i :3000 | xargs kill -9 2>/dev/null || true
```

### 4.2 Git & Netlify Release Runbook
When the user explicitly instructs to commit, merge, and deploy to Netlify:

```bash
# 1. Verify working directory and test builds
cd /Users/karan/workspace/all-india-tenders-fe
npx tsc --noEmit && npm run build

# 2. Commit changes on main (if requested)
git add .
git commit -m "<concise descriptive message>"
git push origin main

# 3. Merge to netlify branch and deploy
git checkout netlify
git merge main
git push origin netlify

# 4. Return to main
git checkout main
```

*Always display the executed commands in the final response to the user.*
