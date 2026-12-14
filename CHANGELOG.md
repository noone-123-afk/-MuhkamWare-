# Changelog

All notable changes to the **MuhkamWare (مُحْكَمْوِير)** platform modules (**Decision Tree Analysis** and **Production, Shift Scheduling & Internal Transport**) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.1.0] — 2026-12-14

### Added — Production, Shift Scheduling & Internal Transport Module
- **Four-Layer Scheduling Architecture:**
  - **Layer 1 (`src/utils/schedulingEngine.ts`, `src/utils/schedulingUtils.ts`):** Pure `Decimal.js` (20-digit precision, `ROUND_HALF_UP`) math engine for Cycle / Takt Time, Capacity Utilization, Shift Capacity, exact rational Shop-Floor OEE (`A × P × Q`), and Internal Material Handling Costing.
  - **Layer 2 (`src/utils/schedulingChk.ts`, `src/utils/schedulingChkMiddleware.ts`):** Strict 12-rule Self-Check Validation Gate (`CHK-SCH-01` .. `CHK-SCH-12`) covering physical bounds, shift capacity conservation, OEE bounds, SMED overhead (`<= 25%`), MHE congestion (`<= 85%`), unit confusion detection, discrete integrality, and 7-day roster lower bounds.
  - **Layer 3 (`src/utils/schedulingService.ts`):** Full orchestration pipeline (`performFullCalculation`) unifying time-unit normalization, Pre-CHK validation, isolated Engine computation, Output CHK invariants (`OEE <= 100%`), bilingual recommendations, and audit logging.
  - **Layer 4 (`src/components/Scheduling*.tsx`):** Modular React 19 UI (`SchedulingComponent.tsx`, `SchedulingInput.tsx`, `SchedulingCHK.tsx`, `SchedulingOutput.tsx`) integrated into `ShiftSchedulingProductView.tsx` with Chart.js OEE Gauge and Capacity-vs-Demand bar chart, Excel/PDF exports, dark theme, and confirmation modals.
- **Bilingual Locale Enrichment (`src/i18n/locales/{ar,en}/scheduling.json`):** Added synchronized UI labels, live validation feedback, `chkRules` (`CHK-SCH-01`..`12`), `errors`, and `recommendations` keys.
- **Comprehensive Testing & Documentation:** Expanded `schedulingChk.test.ts`, `schedulingEngine.test.ts`, `schedulingService.test.ts`, and `schedulingUiSuite.test.ts`; authored `docs/SCHEDULING_README.md`, `docs/SCHEDULING_API.md`, `docs/SCHEDULING_REFERENCE_TEST_CASES.md`, and `docs/SCHEDULING_DEVELOPER.md`.

---

## [1.0.0] — 2026-12-14

### Added
- **Four-Layer Zero-Defect Engineering Architecture:**
  - **Layer 1 (`src/utils/decisionTreeEngine.ts` & `src/utils/decisionTreeSolver.ts`):** Pure `Decimal.js` (20-digit precision, `ROUND_HALF_UP`) calculation core for EMV, $\text{EMV}^*$, EPPI, EVPI, Net EMV, sequential backward induction rollback, Bayesian EVII revision, and sensitivity sweeps.
  - **Layer 2 (`src/utils/decisionTreeChk.ts`):** Comprehensive Self-Check verification middleware (`CHK-01` through `CHK-07`) with critical halting and warning gates (`ISO 31000` & `IEC 31010` aligned).
  - **Layer 3 (`src/utils/decisionTreeService.ts`):** Orchestration layer (`performFullCalculation`, `performQuickCalculation`, `performBatchCalculation`) with multi-currency FX conversion (`USD`, `JOD`, `EUR`, `SAR`, `AED`) and 4-decimal output summaries.
  - **Layer 4 (`src/components/DecisionTree*.tsx`):** Modular React 19 UI featuring Matrix Builder, Sequential Tree Builder, interactive D3 tree diagram, Chart.js EMV bar chart, Doughnut value breakdown chart, Risk Range scatter/error-bar view, and Monte Carlo Batch Runner (`DecisionMonteCarloBatchPanel.tsx`).
- **Audited Reporting & Export Pipeline:**
  - **Audited PDF Audit Report (`src/utils/decisionTreePdfAuditExport.ts`):** Native `jsPDF` + `jspdf-autotable` professional document generator with Executive KPIs, CHK-01..07 tables, Payoff Matrix / Backward Induction rollback, Sensitivity Sweep, Monte Carlo Batch distribution metrics, and `Page X of Y` footers.
  - **Audited SheetJS Workbook (`src/utils/decisionTreeSheetJsExport.ts`):** 5-sheet `.xlsx` audit export (`Executive Summary`, `Payoff Matrix`, `CHK Verification`, `Sensitivity Analysis`, `Risk & Utility`).
  - **ExcelJS Multi-Sheet Formula Workbook (`src/utils/excelExport.ts`):** Native formula-backed workbooks (`=SUM(...)`, `=MAX(...)`).
- **Bilingual (AR RTL / EN LTR) i18n Support:** Structured `src/i18n/locales/ar/translation.json` and `src/i18n/locales/en/translation.json` with `decisionTree`, `header`, `actions`, `charts`, `monteCarlo`, `chk`, and `errors` namespaces.
- **Automated Test & Verification Package:** 7 comprehensive `node:test` suites under `src/utils/__tests__/` covering Engine equations, Service Layer orchestration, CHK-01..07 rules, Reference Test Cases 1–3, Monte Carlo batch stability, SheetJS export, PDF audit generation, and UI/i18n parity.
- **Documentation & Governance Suite:** Added `README.md`, `docs/API.md`, `docs/REFERENCE_TEST_CASES.md`, `docs/DEVELOPER.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, and MIT `LICENSE`.

### Changed
- Standardized payoff orientation normalization supporting both `alt-by-state` and `state-by-alt` inputs without mutating user matrices.
- Upgraded `DecisionMonteCarloBatchPanel.tsx` with Tailwind utility styling, SVG `EMV*` frequency distribution histogram, and direct Audited PDF export wiring.
- Enhanced `package.json` with standardized `test`, `test:coverage`, `format`, `engines`, and `browserslist` fields.

### Deprecated
- None in this initial `v1.0.0` release.

### Removed
- Eliminated inline `style={{}}` overrides in `DecisionMonteCarloBatchPanel.tsx` in favor of consistent Tailwind v4 utility classes.

### Fixed
- Guarded `sanitizePdfText` trailing punctuation regex in `src/utils/decisionTreePdfAuditExport.ts` so parenthesized labels (e.g., `Alt A (50%)`) remain intact in PDF exports.
- Replaced `jsPDF` internal page-counter call with public `doc.getNumberOfPages()` API for strict TypeScript 7 compatibility.
- Prevented `-0.0000` / floating-point subtraction drift in `EVPI` edge cases when probabilities are deterministic (`P = [1, 0]`).

### Security
- Zero client-side secret exposure; all external environment credentials stay isolated inside Express server routes (`server.ts`).
- Enforced finite-number guards and `CHK-01`..`CHK-06` Critical validation gates prior to executing any quantitative computation or export.
