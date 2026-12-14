# MuhkamWare Production & Shift Scheduling — Developer Guide (`docs/SCHEDULING_DEVELOPER.md`)

> Technical architecture, isolated engine conventions, KPI & CHK rule extension playbooks, coding style, testing methodology, and debugging handbook for the **Production, Shift Scheduling & Internal Transport** module.

---

## Table of Contents

1. [System Architecture & Layering](#1-system-architecture--layering)
2. [Data Flow Diagram](#2-data-flow-diagram)
3. [Extension Playbooks](#3-extension-playbooks)
   - [Adding a New Industrial Engineering KPI](#adding-a-new-industrial-engineering-kpi)
   - [Adding a New CHK Rule (`CHK-SCH-13`)](#adding-a-new-chk-rule-chk-sch-13)
4. [Code Style & Engineering Standards](#4-code-style--engineering-standards)
5. [Testing, Coverage & Debugging Steps](#5-testing-coverage--debugging-steps)

---

## 1. System Architecture & Layering

The Scheduling & Transport tool follows MuhkamWare's **Four-Layer Zero-Defect Architecture**, keeping mathematical equations strictly decoupled from React rendering and export side effects:

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Layer 4: Presentation & Interactive Studio (React 19 + Tailwind CSS v4)    │
│  src/components/ShiftSchedulingProductView.tsx                             │
│  src/components/SchedulingComponent.tsx (useReducer + Modal + Header/Footer)│
│  src/components/SchedulingInput.tsx · SchedulingCHK.tsx · SchedulingOutput │
└────────────────────────────────────┬───────────────────────────────────────┘
                                     │ Normalized UI Payload
                                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ Layer 3: Service & Orchestration                                           │
│  src/utils/schedulingService.ts (performFullCalculation, recommendations)  │
└──────────────┬───────────────────────────────────────────┬─────────────────┘
               │ Runs Pre-CHK & Output CHK                 │ Calls pure formulas
               ▼                                           ▼
┌────────────────────────────────────┐   ┌───────────────────────────────────┐
│ Layer 2: Verification Middleware   │   │ Layer 1: Pure Engine & Utils      │
│  src/utils/schedulingChk.ts        │   │  src/utils/schedulingEngine.ts    │
│  src/utils/schedulingChkMiddleware │   │  src/utils/schedulingUtils.ts     │
│  CHK-SCH-01 .. CHK-SCH-12          │   │  Decimal.js (precision: 20)       │
└────────────────────────────────────┘   └───────────────────────────────────┘
```

### Key Architectural Guarantees
- **Zero UI Leakage:** `schedulingEngine.ts`, `schedulingChk.ts`, `schedulingChkMiddleware.ts`, and `schedulingUtils.ts` contain zero React, Chart.js, or DOM imports and run cleanly under Node.js (`tsx --test`).
- **Pre/Post Gatekeeping:** `schedulingService.ts` runs all 12 `CHK-SCH` rules before calling the Engine and validates output invariants (e.g., `OEE <= 100%`) afterward.
- **Arbitrary-Precision Arithmetic:** All monetary, cycle-time, utilization, and OEE ratios use `Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP })`.

---

## 2. Data Flow Diagram

1. **Form State (`SchedulingInput.tsx`):** User enters shift length (`min` or `hr`), breaks, demand, setup time, cycle time, downtime, produced/defective counts, and optional internal transport leg parameters.
2. **State Reduction (`SchedulingComponent.tsx`):** `buildServicePayloadFromState()` subtracts breaks from converted shift duration (`hoursToMinutes` when `hr`), normalizes distance unit rates (`per_km` → `/ 1000`), and passes a typed `SchedulingServiceInput` to `performFullCalculation()`.
3. **Normalization (`schedulingUtils.ts`):** `normalizeSchedulingData()` converts remaining time units and sanitizes comma-formatted strings into finite numbers.
4. **Pre-CHK Gate (`validationMiddleware`):** Evaluates `CHK-SCH-01 .. CHK-SCH-12`. Any `Critical` failure sets `canProceed = false`, aborts engine execution cleanly, and returns bilingual messages + suggested actions (`SchedulingCHK.tsx`).
5. **Isolated Computation (`schedulingEngine.ts`):** Executes `calculateShiftCapacity`, `calculateCycleTime`, `calculateUtilizationRate`, and optionally `calculateOeeFromShopFloorData` and `calculateInternalTransportCost`.
6. **Output CHK & Recommendation (`schedulingService.ts`):** Runs post-calculation CHK, verifies `oeePercent <= 100.0001`, constructs localized `recommendationAr`/`recommendationEn`, and emits `SchedulingServiceResponse` for `SchedulingOutput.tsx`.

---

## 3. Extension Playbooks

### Adding a New Industrial Engineering KPI

1. **Implement Pure Formula (`src/utils/schedulingEngine.ts`):**
   - Add a typed interface (e.g., `LineEfficiencyResult`) and a pure function using `assertPositiveFinite` / `assertNonNegativeFinite` and `Decimal.js`.
   - Include a 4-decimal string field (`*Fixed4: formatFixedDecimal(val, 4)`) alongside numeric fields.
2. **Wire into Service (`src/utils/schedulingService.ts`):**
   - Extend `SchedulingComputedResults` and `summary4Decimals`.
   - Call your new Engine function inside Step 2 of `performFullCalculation()` and enrich `generateEngineeringRecommendation()` if threshold guidance applies.
3. **Expose in UI & Translations:**
   - Add localized AR & EN labels in **both** `src/i18n/locales/ar/scheduling.json` and `src/i18n/locales/en/scheduling.json` (CI checks 100% key parity!).
   - Render the metric inside `src/components/SchedulingOutput.tsx`.
4. **Verify with 3 Unit Tests:**
   - Add Happy Path, Boundary Edge Case, and Error Guard tests to `src/utils/__tests__/schedulingEngine.test.ts` and integration checks to `schedulingService.test.ts`.

### Adding a New CHK Rule (`CHK-SCH-13`)

1. **Extend Rule Code Type (`src/utils/schedulingChk.ts`):**
   - Add `'CHK-SCH-13'` to `SchedulingChkCode`.
2. **Write Pure Validator Function:**
   - Export `checkChkSch13...(...)` returning `SchedulingChkResult` with bilingual `name`/`nameEn`, `message`/`messageEn`, `action`/`actionEn`, `measuredAr`/`measuredEn`, `priority` (`'Critical' | 'Warning'`), and `type` (`'Range' | 'Logical' | 'Mathematical' | 'Completeness'`).
3. **Register in Middleware (`src/utils/schedulingChkMiddleware.ts`):**
   - Append the new validator to the `steps` array inside `validationMiddleware()`.
4. **Add i18n Keys & Tests:**
   - Add `CHK-SCH-13` under `chkRules` in both `ar/scheduling.json` and `en/scheduling.json`.
   - Assert pass, fail, and boundary extremes in `src/utils/__tests__/schedulingChk.test.ts`.

---

## 4. Code Style & Engineering Standards

| Rule | Standard |
|---|---|
| **TypeScript Strictness** | Zero errors under `tsc --noEmit` (`npm run lint`); avoid `any` in engine/service/CHK signatures. |
| **Decimal Precision** | Never divide/multiply financial or OEE KPIs with native JS float before final display rounding; compute full fractions in `Decimal.js`. |
| **Tailwind v4 CSS** | Use Tailwind utility classes with RTL/LTR logical properties (`ps-*`, `pe-*`, `ms-*`, `me-*`, `text-start`); avoid inline `style={{}}`. |
| **i18n Synchronization** | Every key added to `ar/scheduling.json` MUST exist identically in `en/scheduling.json` (`schedulingUiSuite.test.ts` enforces equality). |
| **Tests** | Use `node:test` + `node:assert/strict` executed via `tsx --test`. |

---

## 5. Testing, Coverage & Debugging Steps

### Running Tests & Coverage
```bash
# Run full platform test suite (Decision Tree + Scheduling)
npm test

# Run Scheduling suites with experimental code coverage
npx tsx --test --experimental-test-coverage src/utils/__tests__/scheduling*.test.ts

# Run full project TypeScript & Vite production build verification
npm run lint && npm run build
```

### Debugging Checklist
1. **Unexpected `CHK-SCH-02` Halts:** Check `downtime + setupTime + (demand * cycleTime)` vs `shiftDuration - breaksMin`. Inspect `response.chkPreReport.criticalErrors` for exact measured vs limit values.
2. **OEE Rounding Discrepancies (`71.2500%` vs `71.2472%`):** Confirm `calculateOeeFromShopFloorData()` is being used with raw shop-floor counts so rational fractions like `P = 300/360` stay exact inside `Decimal.js`.
3. **Shift Hour vs Minute Mismatches (`CHK-SCH-09`):** Ensure `timeUnit: 'hr'` is passed when `shiftDuration < 60` so `normalizeSchedulingData()` multiplies hours by `60` cleanly.
4. **i18n Test Failure:** If `schedulingUiSuite.test.ts` fails on `flattenKeys`, compare `src/i18n/locales/ar/scheduling.json` and `en/scheduling.json` for missing or misspelled keys.
