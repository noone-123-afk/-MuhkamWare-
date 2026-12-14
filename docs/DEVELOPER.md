# MuhkamWare — Developer Guide (دليل المطور الهندسي)

> Technical architecture, state design, extension playbooks, testing methodology, and deployment handbook for the **MuhkamWare (مُحْكَمْوِير)** platform and its **Decision Tree Analysis** module.  
> **Production & Shift Scheduling Developer Guide:** See [`docs/SCHEDULING_DEVELOPER.md`](./SCHEDULING_DEVELOPER.md).

---

## Table of Contents

1. [System Architecture & Layering](#system-architecture--layering)
2. [Design Patterns & Engineering Principles](#design-patterns--engineering-principles)
3. [End-to-End Data Flow](#end-to-end-data-flow)
4. [State Management & Persistence](#state-management--persistence)
5. [Extension Playbooks](#extension-playbooks)
   - [Adding a New Operations Research Tool](#adding-a-new-operations-research-tool)
   - [Adding a New CHK Verification Rule](#adding-a-new-chk-verification-rule)
   - [Adding a New Interface Language](#adding-a-new-interface-language)
   - [Adding a New Chart.js Visualization](#adding-a-new-chartjs-visualization)
6. [Testing, Coverage & Debugging](#testing-coverage--debugging)
7. [Build, Deployment, Environment & Monitoring](#build-deployment-environment--monitoring)

---

## System Architecture & Layering

MuhkamWare enforces a strict **Four-Layer Zero-Defect Engineering Architecture** that keeps mathematical equations completely isolated from React rendering and browser side effects:

```
┌───────────────────────────────────────────────────────────────────────────┐
│ Layer 4: Presentation & Interactive UI (React 19 + Tailwind CSS v4)       │
│  src/components/DecisionTreeEvpiView.tsx  ·  DecisionTree.tsx             │
│  DecisionTreeInput.tsx · DecisionTreeOutput.tsx · DecisionTreeCHK.tsx     │
│  DecisionMonteCarloBatchPanel.tsx · D3DecisionTreeDiagram.tsx            │
└───────────────────────────────────┬───────────────────────────────────────┘
                                    │ Dispatches validated state / requests
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│ Layer 3: Service & Export Orchestration                                   │
│  src/utils/decisionTreeService.ts        (Full / Quick / Batch pipelines) │
│  src/utils/decisionTreeSheetJsExport.ts  (5-sheet audited .xlsx export)   │
│  src/utils/decisionTreePdfAuditExport.ts (jsPDF + autoTable audit report) │
│  src/utils/decisionTreeMonteCarlo.ts     (Stochastic uncertainty runner)  │
└──────────────┬──────────────────────────────────────────┬─────────────────┘
               │ Runs Pre-CHK / Post-CHK                  │ Invokes pure math
               ▼                                          ▼
┌────────────────────────────────────┐   ┌──────────────────────────────────┐
│ Layer 2: Verification Middleware   │   │ Layer 1: Pure Engine Core        │
│  src/utils/decisionTreeChk.ts      │   │  src/utils/decisionTreeEngine.ts │
│  src/utils/chkEngine.ts            │   │  src/utils/decisionTreeSolver.ts │
│  CHK-01 .. CHK-07 (ISO 31000)      │   │  src/utils/decisionTreeUtils.ts  │
│  Critical Halt vs Warning Gates    │   │  Decimal.js (precision: 20)      │
└────────────────────────────────────┘   └──────────────────────────────────┘
```

### Runtime Topology
- **Client SPA:** Vite 8 + React 19 + React Router v7 with locale-prefixed routes (`/ar/*` RTL and `/en/*` LTR) hosted inside `src/App.tsx`.
- **Express Host (`server.ts`):** Listens on `0.0.0.0:3000`. Mounts `vite.middlewares` in development (`NODE_ENV !== 'production'`), serves static `dist/` assets in production, exposes `/api/health` and `/api/decisions/evaluate`, and keeps optional `GEMINI_API_KEY` server-side.

---

## Design Patterns & Engineering Principles

| Pattern | Implementation Location | Rationale |
| :--- | :--- | :--- |
| **Pure Functional Core** | `decisionTreeEngine.ts`, `decisionTreeSolver.ts`, `decisionTreeUtils.ts` | Zero DOM or React dependencies; executes identically under Node.js `tsx --test` and browser bundles. |
| **Pre/Post Validation Gatekeeper** | `decisionTreeChk.ts`, `decisionTreeService.ts` | Executes `CHK-01..06` before math runs; aborts immediately on `Critical` failures and validates `CHK-07` ($\text{EVPI} \ge 0$) afterward. |
| **Arbitrary-Precision Financial Math** | `Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP })` | Eliminates IEEE-754 floating-point drift on sums like `0.1 + 0.2 + 0.7 === 1.0` and prevents `-0.0000` EVPI edge artifacts. |
| **Reducer-Driven Studio State** | `DecisionTree.tsx` (`useReducer`) | Atomic transitions for adding/removing alternatives or states, normalizing probabilities, loading textbook presets, and resetting safely. |
| **Canvas Snapshot Serialization** | `DecisionTreeOutput.tsx` -> `decisionTreePdfAuditExport.ts` | Captures live Chart.js canvases (`toDataURL('image/png')`) and SVG/D3 snapshots cleanly into multi-page PDF reports. |

---

## End-to-End Data Flow

1. **User Entry (`DecisionTreeInput.tsx` / `DecisionTreeEvpiView.tsx`):** Users edit alternative names, state probabilities, payoff cells, unified currency (`USD`, `JOD`, `EUR`, `SAR`, `AED`), and `studyCost`, or load a preset (`heizer`, `renewable`, `suppliers`).
2. **Pre-Validation (`runDecisionTreeChkMiddleware`):** Evaluates `CHK-01` through `CHK-06`:
   - Any `Critical` failure (`CHK-01`, `CHK-02`, `CHK-03`, `CHK-04`, `CHK-06`) sets `criticalPassed = false`, blocks engine execution, and highlights the offending controls with bilingual remediation instructions.
   - `CHK-05` currency inconsistency raises a `Warning` while permitting audited continuation.
3. **Engine Execution (`solveDecisionTreeEngine`):** Normalizes matrix orientation (`alt-by-state` vs `state-by-alt`), deducts optional `upfrontCosts`, computes `EMV`, `EMV*`, `EPPI`, `EVPI`, `Net EMV`, and efficiency/risk metrics via `Decimal.js`.
4. **Post-Validation (`CHK-07`):** Verifies $\text{EVPI} = \text{EPPI} - \text{EMV}^* \ge 0$ and checks economic feasibility ($C_{\text{study}} \le \text{EVPI}$).
5. **Visualization & Export:** Renders Chart.js charts (EMV Bar, Value Doughnut, Risk Range), D3 decision tree nodes, Monte Carlo batch histograms, and exports `.xlsx` (SheetJS / ExcelJS) and `.pdf` (jsPDF) artifacts on demand.

---

## State Management & Persistence

- **Language & Direction (`src/contexts/LanguageContext.tsx`):**
  - Reads route prefix (`/ar` vs `/en`) with fallback to `localStorage.getItem('muhkamware_lang')` (default `'ar'`).
  - Synchronizes `<html lang>`, `<html dir="rtl|ltr">`, `<title>`, and OpenGraph `<meta>` tags automatically on route transitions.
- **Studio State (`DecisionTree.tsx` & `DecisionTreeEvpiView.tsx`):**
  - Matrix/tree builder models are held in deterministic React state (`useReducer` / `useState`) with zero server-side round-trips required for calculation.
  - Export helpers encode Unicode/UTF-8 metadata safely (`sanitizePdfText` for standard PDF Helvetica fonts; native UTF-8 XML inside `.xlsx`).
- **Environment Secrets:** Quantitative calculations run 100% client-side in-browser; only `/api/decisions/evaluate` uses server-side `process.env.GEMINI_API_KEY`.

---

## Extension Playbooks

### Adding a New Operations Research Tool

1. **Create Pure Engine & CHK Modules:** Add `src/utils/<tool>Engine.ts` and `src/utils/<tool>Chk.ts` using `Decimal.js` and `ChkSuiteReport` from `src/utils/chkEngine.ts`.
2. **Register Tool View:** Create `src/components/<Tool>View.tsx` following the Input → Actions → Output + `ChkSheetPanel` layout.
3. **Wire Route & Department Catalog:**
   - Add module metadata to `src/data/departments.ts` and `QUICK_GOAL_ROUTES`.
   - Register `<Route path="departments/industrial-engineering/operations-research/<slug>" element={<YourToolView />} />` inside `LocalizedShell` in `src/App.tsx`.
4. **Add Unit Tests:** Create `src/utils/__tests__/<tool>.test.ts` validating textbook reference cases and CHK edge failures.

### Adding a New CHK Verification Rule

1. **Update Rule Union:** Extend `DecisionChkRuleCode` in `src/utils/decisionTreeChk.ts` (e.g., `'CHK-08'`).
2. **Write Pure Validator:** Implement `validateChk08...(): DecisionChkValidationOutput` returning `code`, `nameAr`/`nameEn`, `checkType`, `priority` (`'Critical' | 'Warning' | 'Info'`), `isValid`, `message`/`messageEn`, and `action`/`actionEn`.
3. **Register in Suite & Middleware:** Append the validator step inside `runDecisionTreeChkSuite` and `runDecisionTreeChkMiddleware`, and add key mappings to `DECISION_TREE_CHK_I18N_KEYS`.
4. **Sync Translations & Tests:** Add matching keys under `"chk"` in `src/i18n/locales/ar/translation.json` and `src/i18n/locales/en/translation.json`, and assert both pass/fail states in `src/utils/__tests__/decisionTreeChk.test.ts`.

### Adding a New Interface Language

1. **Create Locale Bundle:** Copy `src/i18n/locales/en/translation.json` to `src/i18n/locales/<lang>/translation.json` and translate all keys across `decisionTree`, `header`, `actions`, `charts`, `monteCarlo`, `chk`, and `errors`.
2. **Extend Core Translation Map:** Add the language schema entry in `src/i18n/translations.ts` and update `AppLang` union (`'ar' | 'en' | '<lang>'`).
3. **Register Routing & Direction:** Add `<Route path="/<lang>/*" element={<LocalizedShell />} />` in `src/App.tsx` and update `dir` resolution in `src/contexts/LanguageContext.tsx`.
4. **Verify Key Parity:** Extend `src/utils/__tests__/decisionTreeUiSuite.test.ts` so CI verifies 100% key parity across every locale.

### Adding a New Chart.js Visualization

1. **Register Chart.js Controllers:** Import and register required elements (`BarController`, `LineController`, `Tooltip`, etc.) once via `Chart.register(...)`.
2. **Build Reactive Canvas Component:** Initialize `new Chart(canvasRef.current, { ... })` inside `useEffect`, pass localized labels and `rtl: lang === 'ar'` on tooltips/legends, and call `chart.destroy()` in the cleanup return.
3. **Support Theme & PDF Snapshots:** Expose a canvas capture callback (`canvas.toDataURL('image/png')`) to pass `PdfVisualSnapshot` frames into `downloadAuditedDecisionTreePdf`.
4. **Maintain Utility Styling:** Wrap the `<canvas>` in a Tailwind container (`relative h-72 w-full`) with zero inline CSS styling.

---

## Testing, Coverage & Debugging

### Automated Test Suites (`src/utils/__tests__/`)

| Suite File | Focus Area |
| :--- | :--- |
| `decisionTreeEngine.test.ts` | Pure equations (`EMV`, `EPPI`, `EVPI`, `Net EMV`), tie detection, `Case 1` & `Case 2` |
| `decisionTreeService.test.ts` | `DecisionTreeAnalysisService`, FX currency conversion, batch runs, `Case 3` (`EVPI=0`) |
| `decisionTreeChk.test.ts` | Individual `CHK-01..07` checks, `validationMiddleware`, `haltOnFirstCritical` |
| `decisionTreeMonteCarlo.test.ts` | Normal, Uniform, Triangular, and PERT stochastic convergence & win rates |
| `decisionTreeSheetJsExport.test.ts` | 5-sheet SheetJS `.xlsx` binary generation and round-trip parsing |
| `decisionTreePdfAuditExport.test.ts` | jsPDF document generation, multi-page numbering, `sanitizePdfText` integrity |
| `decisionTreeUiSuite.test.ts` | AR/EN locale key parity (`decisionTree`, `chk`, `errors`) & UI calculation flows |

### Commands

```bash
# Run all unit tests
npm test

# Run tests with Node.js experimental coverage report
npm run test:coverage

# Strict TypeScript compilation check
npm run lint

# Production bundle verification
npm run build
```

### Debugging Tips
- **Decimal Floating Drift:** Check `Decimal.precision` (`20`) and avoid mixing raw JS `+`/`-` with `Decimal` instances before final display rounding.
- **Payoff Orientation Mismatches:** When passing matrices manually, set `payoffOrientation: 'state-by-alt'` if rows represent states and columns represent alternatives; default is `'alt-by-state'`.
- **PDF Font Artifacts:** `jsPDF` built-in `helvetica` handles Latin glyphs cleanly; `sanitizePdfText` normalizes punctuation and guards RTL/non-ASCII metadata inside PDF tables.
- **Tailwind v4 Constraints:** Keep `@import "tailwindcss";` in global CSS and avoid arbitrary inline `style={{}}` objects inside TSX components.

---

## Build, Deployment, Environment & Monitoring

### Build & Production Startup
```bash
# 1. Build optimized Vite frontend into dist/
npm run build

# 2. Launch Express production host on port 3000
NODE_ENV=production npm start
```
> Note: `package.json` configures `"start": "node server.ts"` (supported natively on Node.js `>= 22.6` / Cloud Run runtimes or via `npx tsx server.ts`).

### Environment Variables (`.env.example`)

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `PORT` | Server (`server.ts`) | HTTP bind port (default `3000`, bound to `0.0.0.0`). |
| `NODE_ENV` | Server (`server.ts`) | `'production'` serves `dist/`; otherwise attaches Vite SSR/dev middleware. |
| `GEMINI_API_KEY` | Server-Only | Optional key enabling `/api/decisions/evaluate`; never exposed to `VITE_*` client code. |
| `APP_URL` | Server / Hosting | Canonical deployment URL for self-referential runtime links. |

### Monitoring & Health Checks
- **Liveness Endpoint:** `GET /api/health` returns HTTP `200` with `{ "ok": true, "decisionsConfigured": boolean }`.
- **Error Boundary:** `src/components/ErrorBoundary.tsx` wraps the root React tree to catch rendering exceptions gracefully without leaking stack traces in production UI.
- **Browser Compatibility:** Targets browsers matching `browserslist` (`> 0.5%`, `last 2 versions`, `Firefox ESR`, `not dead`).
